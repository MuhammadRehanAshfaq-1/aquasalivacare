import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  CUSTOMER_RECORDS_CSV_FILE,
  CUSTOMER_RECORDS_JSON_FILE,
  FLAGSHIP_PRODUCT_IMAGE,
  MASTER_REPORT_JSON_FILE,
  MASTER_REPORT_TXT_FILE,
  getAdminUser,
  getOperationalReport,
  loadDb,
  sanitizeUser,
  saveDb,
  syncOperationalFiles,
  verifyAdminPasscode,
} from './server/db.ts';
import {
  authenticateToken,
  optionalAuth,
  requireRoles,
  resolveUploadFilePath,
  securityLimiter,
  signToken,
  uploadMiddleware,
  type AuthedRequest,
} from './server/middleware.ts';
import {
  addStock,
  buildCustomerDashboardExport,
  calculateCartSummary,
  calculateSlaDeadline,
  deductStock,
  findConsolidatableOrder,
  formatCustomerExportCsv,
  generateSalesReport,
  getLowStockAlerts,
  mergeOrderItems,
  normalizeClientIp,
  SLA_LABELS,
  upsertCustomerRecord,
  validatePaymentInput,
  type AuditLogEntry,
  type EmailNotificationRecord,
  type Order,
  type OrderItem,
  type OrderStatus,
  type PaymentMethod,
  type PaymentTransaction,
  type Product,
  type Role,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
} from './src/lib/commerce.ts';
import { validateInquiryForm, validateNewsletterEmail } from './src/lib/oralCare.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const BRAND_STORE_FILE = path.join(DATA_DIR, 'brand-portal.json');
const STARTED_AT = Date.now();

interface NewsletterEntry {
  id: string;
  email: string;
  subscribedAt: string;
}

interface InquiryEntry {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  sizePreference: string;
  message: string;
  createdAt: string;
}

interface ReviewEntry {
  id: string;
  authorName: string;
  routineContext: string;
  comment: string;
  status: 'Pending verification (Prototype submission)';
  createdAt: string;
}

interface BrandPortalStore {
  newsletter: NewsletterEntry[];
  inquiries: InquiryEntry[];
  reviews: ReviewEntry[];
}

function loadBrandStore(): BrandPortalStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(BRAND_STORE_FILE)) {
    try {
      const raw = fs.readFileSync(BRAND_STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as BrandPortalStore;
      if (parsed && Array.isArray(parsed.newsletter) && Array.isArray(parsed.inquiries) && Array.isArray(parsed.reviews)) {
        return parsed;
      }
    } catch {
      // fall back to clean empty store
    }
  }
  const empty: BrandPortalStore = {
    newsletter: [],
    inquiries: [],
    reviews: [],
  };
  fs.writeFileSync(BRAND_STORE_FILE, JSON.stringify(empty, null, 2), 'utf8');
  return empty;
}

function saveBrandStore(store: BrandPortalStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(BRAND_STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function appendEmailLog(
  db: ReturnType<typeof loadDb>,
  entry: Omit<EmailNotificationRecord, 'id' | 'createdAt'>
): void {
  db.emailLogs.unshift({
    id: `eml-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  if (db.emailLogs.length > 200) {
    db.emailLogs = db.emailLogs.slice(0, 200);
  }
}

function appendAuditLog(
  db: ReturnType<typeof loadDb>,
  entry: Omit<AuditLogEntry, 'id' | 'createdAt'>
): void {
  db.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  if (db.auditLogs.length > 200) {
    db.auditLogs = db.auditLogs.slice(0, 200);
  }
}

function csvCell(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getClientIp(req: Request): string {
  return normalizeClientIp(req.ip || req.socket?.remoteAddress);
}

function triggerLowStockAlertIfNeeded(
  db: ReturnType<typeof loadDb>,
  product: Product,
  now: string
): void {
  const margin = db.settings?.lowStockMargin ?? 10;
  if (product.stock >= margin) return;

  const adminUser = getAdminUser(db);
  const adminEmail = adminUser?.email ?? 'ops@aquasalivacare.com';
  const severityLabel = product.stock <= 0 ? 'OUT OF STOCK' : 'BELOW MARGIN LINE';

  appendEmailLog(db, {
    to: adminEmail,
    subject: `[AquaSalivacare Inventory] ${severityLabel}: ${product.sku} (${product.stock} left < margin ${margin})`,
    template: 'LOW_STOCK_ALERT',
    status: 'DELIVERED',
    summary: `${product.name} fell to ${product.stock} units (margin threshold: ${margin}).`,
  });

  if (adminUser) {
    db.notifications.unshift({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: adminUser.id,
      title: `Inventory Margin Alert: ${product.sku}`,
      body: `${product.name} is at ${product.stock} units (margin line: ${margin}).`,
      type: 'inventory',
      read: false,
      createdAt: now,
    });
  }

  appendAuditLog(db, {
    actorEmail: adminEmail,
    actorRole: 'system',
    action: 'LOW_STOCK_ALERT_TRIGGERED',
    target: product.sku,
    detail: `${product.name} stock (${product.stock}) dropped below margin line (${margin}).`,
  });
}

function archiveOrderRecord(
  db: ReturnType<typeof loadDb>,
  order: Order,
  actorEmail: string,
  actorRole: Role | 'system',
  now: string
): void {
  db.customerRecords = upsertCustomerRecord(db.customerRecords, order, now);
  if (!db.archivedOrders.some((o) => o.id === order.id)) {
    db.archivedOrders.unshift({ ...order, updatedAt: now });
  }
  db.orders = db.orders.filter((o) => o.id !== order.id);
  appendAuditLog(db, {
    actorEmail,
    actorRole,
    action: 'CUSTOMER_ARCHIVED_ORDER_REMOVED',
    target: order.id,
    detail: `Saved customer details for ${order.customerName} (${order.customerEmail}) to persistent customer file and removed ${order.id} from active Orders menu.`,
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));
  app.use('/api', securityLimiter);

  // Health & Deployment probe
  app.get('/api/health', (_req, res) => {
    const db = loadDb();
    res.json({
      status: 'ok',
      service: 'aquasalivacare-enterprise-platform',
      uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
      databaseRecords: {
        users: db.users.length,
        products: db.products.length,
        orders: db.orders.length,
        archivedOrders: db.archivedOrders.length,
        customerRecords: db.customerRecords.length,
        payments: db.payments.length,
        tickets: db.tickets.length,
      },
    });
  });

  // --- Brand Public Endpoints ---
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const check = validateNewsletterEmail(email);
    if (!check.valid) {
      res.status(400).json({ error: check.error });
      return;
    }

    const store = loadBrandStore();
    if (store.newsletter.some((n) => n.email === email)) {
      res.json({
        success: true,
        alreadySubscribed: true,
        message: 'This email is already subscribed to oral-care updates.',
      });
      return;
    }

    const entry: NewsletterEntry = {
      id: `sub-${Date.now()}`,
      email,
      subscribedAt: new Date().toISOString(),
    };
    store.newsletter.unshift(entry);
    saveBrandStore(store);

    const db = loadDb();
    appendEmailLog(db, {
      to: email,
      subject: '[AquaSalivacare] Welcome to Oral Hygiene Transparency Updates',
      template: 'SYSTEM_SECURITY',
      status: 'DELIVERED',
      summary: 'Double opt-in newsletter dispatch logged.',
    });
    saveDb(db);

    res.status(201).json({
      success: true,
      alreadySubscribed: false,
      message: 'Subscribed successfully to product launch & oral-health updates.',
    });
  });

  app.post('/api/inquiries', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim();
    const inquiryType = String(req.body?.inquiryType ?? 'Retail Availability').trim();
    const sizePreference = String(req.body?.sizePreference ?? 'Standard Bottle').trim();
    const message = String(req.body?.message ?? '').trim();

    const check = validateInquiryForm({ name, email, inquiryType, message });
    if (!check.valid) {
      res.status(400).json({ error: check.error });
      return;
    }

    const store = loadBrandStore();
    const entry: InquiryEntry = {
      id: `INQ-${100 + store.inquiries.length + 1}`,
      name,
      email,
      inquiryType,
      sizePreference,
      message,
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(entry);
    saveBrandStore(store);

    const db = loadDb();
    appendEmailLog(db, {
      to: email,
      subject: `[AquaSalivacare Inquiries] Confirmation ${entry.id} (${inquiryType})`,
      template: 'SYSTEM_SECURITY',
      status: 'DELIVERED',
      summary: `Logged ${sizePreference} availability request from ${name}.`,
    });
    saveDb(db);

    res.status(201).json({ success: true, inquiry: entry });
  });

  app.get('/api/reviews', (_req, res) => {
    const store = loadBrandStore();
    res.json({ reviews: store.reviews });
  });

  app.post('/api/reviews', (req, res) => {
    const authorName = String(req.body?.authorName ?? '').trim();
    const routineContext = String(req.body?.routineContext ?? 'Daily Routine').trim();
    const comment = String(req.body?.comment ?? '').trim();

    if (!authorName || comment.length < 10) {
      res.status(400).json({ error: 'Please provide your name and a comment of at least 10 characters.' });
      return;
    }

    const store = loadBrandStore();
    const entry: ReviewEntry = {
      id: `rev-${Date.now()}`,
      authorName,
      routineContext,
      comment,
      status: 'Pending verification (Prototype submission)',
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(entry);
    saveBrandStore(store);

    res.status(201).json({ success: true, review: entry });
  });

  // --- Auth & Admin Gate Endpoints ---
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body ?? {};
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanName = String(name ?? '').trim();
    const rawPassword = String(password ?? '');

    if (!cleanName || !cleanEmail || rawPassword.length < 6) {
      res.status(400).json({ error: 'Name, email, and a password of 6+ characters are required.' });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser = {
      id: db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1,
      name: cleanName,
      email: cleanEmail,
      role: 'customer' as Role,
      emailAlerts: true,
      createdAt: new Date().toISOString(),
      passwordHash: bcrypt.hashSync(rawPassword, 8),
    };
    db.users.push(newUser);
    appendAuditLog(db, {
      actorEmail: cleanEmail,
      actorRole: 'customer',
      action: 'USER_REGISTER',
      target: `User#${newUser.id}`,
      detail: 'Self-service customer account registration.',
    });
    saveDb(db);

    const token = signToken({ id: newUser.id, email: newUser.email, role: newUser.role });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const cleanEmail = String(req.body?.email ?? '').trim().toLowerCase();
    const rawPassword = String(req.body?.password ?? '');

    const db = loadDb();
    const found = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found || !bcrypt.compareSync(rawPassword, found.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    appendAuditLog(db, {
      actorEmail: found.email,
      actorRole: found.role,
      action: 'USER_LOGIN',
      target: `User#${found.id}`,
      detail: 'Authenticated portal session issued.',
    });
    saveDb(db);

    const token = signToken({ id: found.id, email: found.email, role: found.role });
    res.json({ token, user: sanitizeUser(found) });
  });

  app.post('/api/auth/demo', (req, res) => {
    const requestedRole = req.body?.role as Role;
    const role: Role = requestedRole === 'support' || requestedRole === 'admin' ? requestedRole : 'customer';
    const db = loadDb();
    const user = db.users.find((u) => u.role === role) ?? db.users[0];
    if (!user) {
      res.status(404).json({ error: 'Demo profile unavailable.' });
      return;
    }
    const token = signToken({ id: user.id, email: user.email, role: user.role });
    res.json({ token, user: sanitizeUser(user) });
  });

  // Explicit Admin Administration Password Verification ("IRSTW" or process.env.ADMIN_PASSCODE)
  app.post('/api/auth/admin-unlock', (req, res) => {
    const passcode = String(req.body?.passcode ?? '');
    const db = loadDb();

    if (!verifyAdminPasscode(passcode, db)) {
      appendAuditLog(db, {
        actorEmail: 'anonymous',
        actorRole: 'system',
        action: 'ADMIN_UNLOCK_DENIED',
        target: 'AdminConsole',
        detail: 'Rejected invalid admin administration unlock attempt.',
      });
      saveDb(db);
      res.status(401).json({ error: 'Invalid administration password. Access denied.' });
      return;
    }

    const adminUser = db.users.find((u) => u.role === 'admin') ?? db.users[0];
    if (!adminUser) {
      res.status(500).json({ error: 'No administrator profile configured.' });
      return;
    }

    appendAuditLog(db, {
      actorEmail: adminUser.email,
      actorRole: 'admin',
      action: 'ADMIN_CONSOLE_UNLOCKED',
      target: 'AdminConsole',
      detail: 'Admin administration workspace unlocked via verified passcode.',
    });
    appendEmailLog(db, {
      to: adminUser.email,
      subject: '[AquaSalivacare Security] Admin Administration Console Unlocked',
      template: 'SYSTEM_SECURITY',
      status: 'DELIVERED',
      summary: `Privileged admin session issued to ${adminUser.name} after passcode verification.`,
    });
    saveDb(db);

    const token = signToken({ id: adminUser.id, email: adminUser.email, role: 'admin' });
    res.json({ token, user: sanitizeUser(adminUser) });
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  app.patch('/api/auth/profile', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const { name, phone, address, city, postalCode, emailAlerts } = req.body ?? {};
    if (typeof name === 'string' && name.trim()) user.name = name.trim();
    if (typeof phone === 'string') user.phone = phone.trim();
    if (typeof address === 'string') user.address = address.trim();
    if (typeof city === 'string') user.city = city.trim();
    if (typeof postalCode === 'string') user.postalCode = postalCode.trim();
    if (typeof emailAlerts === 'boolean') user.emailAlerts = emailAlerts;
    saveDb(db);
    res.json({ user: sanitizeUser(user) });
  });

  // --- Products & Inventory ---
  app.get('/api/products', (_req, res) => {
    const db = loadDb();
    res.json({ products: db.products });
  });

  app.post('/api/products', authenticateToken, requireRoles('admin', 'support'), (req: AuthedRequest, res) => {
    const { name, sku, category, volume, price, stock, subtitle, description } = req.body ?? {};
    if (!name || !sku || typeof price !== 'number' || typeof stock !== 'number') {
      res.status(400).json({ error: 'Name, SKU, numeric price, and stock quantity are required.' });
      return;
    }
    const db = loadDb();
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      sku: String(sku).trim().toUpperCase(),
      name: String(name).trim(),
      subtitle: String(subtitle ?? 'All-Rounder Oral Care Formulation').trim(),
      category: category || 'Daily Rinse',
      volume: String(volume ?? '250 ml').trim(),
      price: Number(price),
      stock: Math.max(0, Math.floor(Number(stock))),
      image: FLAGSHIP_PRODUCT_IMAGE,
      keyActives: ['Zinc Ion & Xylitol Complex', 'Alcohol-Free Botanical Base'],
      description: String(description ?? 'Balanced daily all-rounder oral care formulation.').trim(),
      clinicalNote: 'Quality batch logged in warehouse inventory.',
    };
    db.products.push(newProduct);
    appendAuditLog(db, {
      actorEmail: req.user?.email ?? 'staff',
      actorRole: req.user?.role ?? 'admin',
      action: 'SKU_CREATE',
      target: newProduct.sku,
      detail: `Registered ${newProduct.name} (${newProduct.stock} units @ $${newProduct.price}).`,
    });
    triggerLowStockAlertIfNeeded(db, newProduct, new Date().toISOString());
    saveDb(db);
    res.status(201).json({ product: newProduct });
  });

  app.patch('/api/products/:id/stock', authenticateToken, requireRoles('admin', 'support'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product SKU not found.' });
      return;
    }
    const action = req.body?.action;
    const quantity = Number(req.body?.quantity);
    try {
      const now = new Date().toISOString();
      product.stock = action === 'add' ? addStock(product.stock, quantity) : deductStock(product.stock, quantity);
      appendAuditLog(db, {
        actorEmail: req.user?.email ?? 'staff',
        actorRole: req.user?.role ?? 'admin',
        action: 'INVENTORY_ADJUST',
        target: product.sku,
        detail: `${action === 'add' ? '+' : '-'}${quantity} units -> on hand ${product.stock}.`,
      });
      triggerLowStockAlertIfNeeded(db, product, now);
      saveDb(db);
      res.json({
        product,
        lowStockAlerts: getLowStockAlerts(db.products, db.settings.lowStockMargin),
        marginLine: db.settings.lowStockMargin,
      });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid stock adjustment.' });
    }
  });

  // --- Payment Gateway Authorization Module ---
  app.post('/api/payments/authorize', optionalAuth, (req: AuthedRequest, res) => {
    const method = (req.body?.method ?? 'CARD') as PaymentMethod;
    const amount = Number(req.body?.amount ?? 0);
    const customerEmail = String(req.body?.email ?? req.user?.email ?? '').trim();
    const cardNumber = req.body?.cardNumber ? String(req.body.cardNumber) : undefined;
    const cardExpiry = req.body?.cardExpiry ? String(req.body.cardExpiry) : undefined;
    const cardCvc = req.body?.cardCvc ? String(req.body.cardCvc) : undefined;
    const invoiceEntity = req.body?.invoiceEntity ? String(req.body.invoiceEntity).trim() : undefined;

    if (!customerEmail || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid billing email and positive order amount are required.' });
      return;
    }

    const validation = validatePaymentInput({
      method,
      cardNumber,
      cardExpiry,
      cardCvc,
      invoiceEntity,
    });
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const db = loadDb();
    const now = new Date().toISOString();
    const payNum = 9100 + db.payments.length;
    const status =
      method === 'CARD' ? 'AUTHORIZED' : method === 'CLINIC_INVOICE' ? 'INVOICED' : 'PENDING_COD';

    const payment: PaymentTransaction = {
      id: `PAY-${payNum}`,
      userId: req.user?.id ?? 0,
      customerEmail,
      method,
      amount: Math.round(amount * 100) / 100,
      currency: 'USD',
      status,
      cardBrand: validation.cardBrand,
      cardLast4: validation.cardLast4,
      invoiceEntity,
      gatewayRef: `AQS-GW-${Date.now().toString(36).toUpperCase()}`,
      createdAt: now,
    };

    db.payments.unshift(payment);
    appendEmailLog(db, {
      to: customerEmail,
      subject: `[AquaSalivacare Payments] ${payment.id} ${status} ($${payment.amount.toFixed(2)})`,
      template: 'PAYMENT_RECEIPT',
      status: 'DELIVERED',
      summary: `Payment gateway ref ${payment.gatewayRef} via ${method}.`,
    });
    saveDb(db);

    res.status(201).json({ success: true, payment });
  });

  // --- Orders & Payment Settlement ---
  app.get('/api/orders', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const allForCustomer = [...db.orders, ...db.archivedOrders];
    const orders =
      req.user?.role === 'admin' || req.user?.role === 'support'
        ? db.orders
        : allForCustomer.filter(
            (o) => o.userId === req.user?.id || o.customerEmail.toLowerCase() === req.user?.email.toLowerCase()
          );
    res.json({ orders });
  });

  app.post('/api/orders', optionalAuth, (req: AuthedRequest, res) => {
    const { items, shipping } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0 || !shipping?.fullName || !shipping?.email || !shipping?.address) {
      res.status(400).json({ error: 'Cart items and complete shipping details are required.' });
      return;
    }

    const db = loadDb();
    const resolvedItems: OrderItem[] = [];

    for (const reqItem of items) {
      const product = db.products.find((p) => p.id === reqItem.productId);
      const qty = Number(reqItem.quantity);
      if (!product || !Number.isInteger(qty) || qty <= 0) {
        res.status(400).json({ error: 'Invalid product or quantity in order.' });
        return;
      }
      if (qty > product.stock) {
        res.status(409).json({
          error: `Insufficient stock for ${product.name}: ${product.stock} remaining.`,
        });
        return;
      }
      resolvedItems.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        price: product.price,
        quantity: qty,
        category: product.category,
      });
    }

    const now = new Date().toISOString();

    // Deduct stock atomically and trigger margin line alerts if stock drops below threshold
    for (const item of resolvedItems) {
      const product = db.products.find((p) => p.id === item.productId)!;
      product.stock = deductStock(product.stock, item.quantity);
      triggerLowStockAlertIfNeeded(db, product, now);
    }

    const summary = calculateCartSummary(resolvedItems);
    const userId = req.user?.id ?? 0;
    const clientIp = getClientIp(req);
    const autoArchive = Boolean(db.settings?.autoArchiveCustomers);
    const existingOrder = autoArchive ? undefined : findConsolidatableOrder(db.orders, clientIp);
    const totalOrderSeq = db.orders.length + db.archivedOrders.length;
    const orderNumber = 2054 + totalOrderSeq;
    const orderId = existingOrder ? existingOrder.id : `ORD-${orderNumber}`;

    // Attach existing authorized payment or create settlement record
    let linkedPayment = shipping.paymentId
      ? db.payments.find((p) => p.id === shipping.paymentId)
      : undefined;

    if (linkedPayment) {
      linkedPayment.orderId = orderId;
      if (linkedPayment.method === 'CARD') {
        linkedPayment.status = 'CAPTURED';
      }
    } else {
      const method = (shipping.paymentMethod ?? 'CARD') as PaymentMethod;
      linkedPayment = {
        id: `PAY-${9100 + db.payments.length}`,
        orderId,
        userId,
        customerEmail: String(shipping.email).trim(),
        method,
        amount: summary.total,
        currency: 'USD',
        status: method === 'CARD' ? 'CAPTURED' : method === 'CLINIC_INVOICE' ? 'INVOICED' : 'PENDING_COD',
        cardLast4: shipping.cardLast4,
        invoiceEntity: shipping.invoiceEntity,
        gatewayRef: `AQS-GW-${Date.now().toString(36).toUpperCase()}`,
        createdAt: now,
      };
      db.payments.unshift(linkedPayment);
    }

    const updatedShipping = {
      fullName: String(shipping.fullName).trim(),
      email: String(shipping.email).trim(),
      phone: String(shipping.phone ?? '').trim(),
      address: String(shipping.address).trim(),
      city: String(shipping.city ?? '').trim(),
      postalCode: String(shipping.postalCode ?? '').trim(),
      paymentMethod: linkedPayment.method,
      paymentId: linkedPayment.id,
      cardLast4: linkedPayment.cardLast4,
      invoiceEntity: linkedPayment.invoiceEntity,
    };

    if (existingOrder) {
      existingOrder.items = mergeOrderItems(existingOrder.items, resolvedItems);
      const combinedSummary = calculateCartSummary(existingOrder.items);
      existingOrder.subtotal = combinedSummary.subtotal;
      existingOrder.shippingFee = combinedSummary.shippingFee;
      existingOrder.tax = combinedSummary.tax;
      existingOrder.total = combinedSummary.total;
      existingOrder.updatedAt = now;
      existingOrder.customerName = updatedShipping.fullName;
      existingOrder.customerEmail = updatedShipping.email;
      existingOrder.shipping = updatedShipping;
      existingOrder.clientIp = clientIp;
      existingOrder.paymentId = linkedPayment.id;
      existingOrder.paymentIds = Array.from(
        new Set([
          ...(existingOrder.paymentIds ??
            (existingOrder.paymentId ? [existingOrder.paymentId] : [])),
          linkedPayment.id,
        ])
      );
      existingOrder.paymentStatus = linkedPayment.status;
      if (existingOrder.userId === 0 && userId > 0) {
        existingOrder.userId = userId;
      }

      const notifUserId = existingOrder.userId || userId;
      if (notifUserId > 0) {
        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          userId: notifUserId,
          title: `Order ${existingOrder.id} Updated (Consolidated 1 Order)`,
          body: `Added ${resolvedItems.length} item(s) from same IP into ${existingOrder.id}. Combined total $${existingOrder.total.toFixed(2)}.`,
          type: 'order',
          read: false,
          createdAt: now,
        });
      }

      appendEmailLog(db, {
        to: existingOrder.customerEmail,
        subject: `[AquaSalivacare] Order ${existingOrder.id} Updated — Consolidated 1 Order (${linkedPayment.id})`,
        template: 'ORDER_CONFIRMATION',
        status: 'DELIVERED',
        summary: `Consolidated ${resolvedItems.length} additional SKU(s) from IP ${clientIp}; combined total $${existingOrder.total.toFixed(2)}.`,
      });

      appendAuditLog(db, {
        actorEmail: existingOrder.customerEmail,
        actorRole: req.user?.role ?? 'customer',
        action: 'ORDER_CONSOLIDATED',
        target: existingOrder.id,
        detail: `Consolidated same-IP checkout (${clientIp}) into ${existingOrder.id}, new total $${existingOrder.total.toFixed(2)} (${linkedPayment.id}).`,
      });

      saveDb(db);
      res.status(200).json({
        order: existingOrder,
        payment: linkedPayment,
        products: db.products,
        consolidated: true,
        archivedToCustomerFile: false,
      });
      return;
    }

    const newOrder: Order = {
      id: orderId,
      userId,
      customerName: updatedShipping.fullName,
      customerEmail: updatedShipping.email,
      items: resolvedItems,
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      tax: summary.tax,
      total: summary.total,
      status: 'PROCESSING',
      paymentId: linkedPayment.id,
      paymentIds: [linkedPayment.id],
      paymentStatus: linkedPayment.status,
      clientIp,
      shipping: updatedShipping,
      createdAt: now,
      updatedAt: now,
    };

    if (autoArchive) {
      archiveOrderRecord(db, newOrder, newOrder.customerEmail, req.user?.role ?? 'customer', now);
    } else {
      db.orders.unshift(newOrder);
    }

    if (userId > 0) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userId,
        title: `Order ${newOrder.id} Confirmed`,
        body: `Payment ${linkedPayment.id} (${linkedPayment.status}) settled for $${newOrder.total.toFixed(2)}.`,
        type: 'order',
        read: false,
        createdAt: now,
      });
    }

    appendEmailLog(db, {
      to: newOrder.customerEmail,
      subject: `[AquaSalivacare] Order ${newOrder.id} Confirmation & Receipt (${linkedPayment.id})`,
      template: 'ORDER_CONFIRMATION',
      status: 'DELIVERED',
      summary: `${resolvedItems.length} SKU(s), Total $${newOrder.total.toFixed(2)} via ${linkedPayment.method}.`,
    });

    appendAuditLog(db, {
      actorEmail: newOrder.customerEmail,
      actorRole: req.user?.role ?? 'customer',
      action: 'ORDER_PLACED',
      target: newOrder.id,
      detail: `Created order $${newOrder.total.toFixed(2)} (${linkedPayment.id}: ${linkedPayment.status}).`,
    });

    saveDb(db);
    res.status(201).json({
      order: newOrder,
      payment: linkedPayment,
      products: db.products,
      consolidated: false,
      archivedToCustomerFile: autoArchive,
    });
  });

  app.patch('/api/orders/:id/status', authenticateToken, requireRoles('admin', 'support'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const status = req.body?.status as OrderStatus;
    const validStatuses: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.status = status;
    order.updatedAt = new Date().toISOString();

    if (order.userId > 0) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: order.userId,
        title: `Order ${order.id} Status: ${status}`,
        body: `Fulfillment status updated to ${status}.`,
        type: 'order',
        read: false,
        createdAt: order.updatedAt,
      });
    }

    appendEmailLog(db, {
      to: order.customerEmail,
      subject: `[AquaSalivacare Dispatch] Order ${order.id} is now ${status}`,
      template: 'ORDER_STATUS',
      status: 'DELIVERED',
      summary: `Fulfillment updated by ${req.user?.email}.`,
    });

    appendAuditLog(db, {
      actorEmail: req.user?.email ?? 'staff',
      actorRole: req.user?.role ?? 'admin',
      action: 'ORDER_STATUS_CHANGE',
      target: order.id,
      detail: `Changed status to ${status}.`,
    });

    saveDb(db);
    res.json({ order });
  });

  // --- Customer Dashboard Download Export ---
  app.get('/api/customer/export', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const combinedOrders = [...db.orders, ...db.archivedOrders];
    const userOrders = combinedOrders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const userPayments = db.payments.filter(
      (p) => p.userId === user.id || p.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const userTickets = db.tickets.filter(
      (t) => t.userId === user.id || t.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const userNotifs = db.notifications.filter((n) => n.userId === user.id);

    const exportDoc = buildCustomerDashboardExport({
      user: sanitizeUser(user),
      orders: userOrders,
      payments: userPayments,
      tickets: userTickets,
      notifications: userNotifs,
    });

    const format = String(req.query.format ?? 'json').toLowerCase();
    if (format === 'csv') {
      const csv = formatCustomerExportCsv(exportDoc);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="aquasalivacare-customer-dashboard-${user.id}.csv"`);
      res.send(csv);
      return;
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="aquasalivacare-customer-dashboard-${user.id}.json"`);
    res.send(JSON.stringify(exportDoc, null, 2));
  });

  // --- Evidence Upload Module (MIME + Path Confinement) ---
  app.post('/api/uploads', optionalAuth, (req: AuthedRequest, res) => {
    uploadMiddleware.single('file')(req, res, (err: unknown) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No file attached.' });
        return;
      }
      const db = loadDb();
      const record = {
        id: `ev-${Date.now()}`,
        name: req.file.filename,
        originalName: req.file.originalname,
        url: `/api/uploads/${encodeURIComponent(req.file.filename)}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
        uploadedAt: new Date().toISOString(),
        uploadedByUserId: req.user?.id ?? 0,
      };
      db.uploads.unshift(record);
      saveDb(db);
      res.status(201).json({ success: true, file: record });
    });
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const safePath = resolveUploadFilePath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Evidence file not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(safePath)}"`);
    res.sendFile(safePath);
  });

  // --- Support Tickets & SLA ---
  app.get('/api/tickets', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const list =
      req.user?.role === 'admin' || req.user?.role === 'support'
        ? db.tickets
        : db.tickets.filter(
            (t) => t.userId === req.user?.id || t.customerEmail.toLowerCase() === req.user?.email.toLowerCase()
          );
    const enriched = list.map((ticket) => ({
      ...ticket,
      evidenceFiles: db.uploads.filter((u) => ticket.evidenceIds.includes(u.id)),
    }));
    res.json({ tickets: enriched });
  });

  app.post('/api/tickets', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { subject, description, category, priority, orderId, evidenceIds } = req.body ?? {};
    if (!subject || !description) {
      res.status(400).json({ error: 'Ticket subject and description are required.' });
      return;
    }
    const safePriority: TicketPriority =
      priority === 'LOW' || priority === 'MEDIUM' || priority === 'HIGH' || priority === 'CRITICAL'
        ? priority
        : 'MEDIUM';
    const now = new Date().toISOString();
    const newTicket: Ticket = {
      id: `TKT-${310 + db.tickets.length}`,
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      orderId: orderId ? String(orderId) : undefined,
      category: category || 'Order Issue',
      subject: String(subject).trim(),
      description: String(description).trim(),
      priority: safePriority,
      status: 'OPEN',
      slaTargetLabel: SLA_LABELS[safePriority],
      slaDeadline: calculateSlaDeadline(now, safePriority),
      evidenceIds: Array.isArray(evidenceIds) ? evidenceIds.map(String) : [],
      replies: [],
      createdAt: now,
      updatedAt: now,
    };
    db.tickets.unshift(newTicket);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      title: `Support Ticket ${newTicket.id} Logged`,
      body: `Assigned ${newTicket.priority} (${newTicket.slaTargetLabel}) response target.`,
      type: 'ticket',
      read: false,
      createdAt: now,
    });
    appendEmailLog(db, {
      to: user.email,
      subject: `[AquaSalivacare Care] Ticket ${newTicket.id} Logged (${newTicket.slaTargetLabel} SLA)`,
      template: 'TICKET_UPDATE',
      status: 'DELIVERED',
      summary: `${newTicket.category}: ${newTicket.subject}`,
    });
    saveDb(db);
    res.status(201).json({
      success: true,
      ticket: {
        ...newTicket,
        evidenceFiles: db.uploads.filter((u) => newTicket.evidenceIds.includes(u.id)),
      },
    });
  });

  app.post('/api/tickets/:id/reply', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const ticket = db.tickets.find((t) => t.id === req.params.id);
    const user = db.users.find((u) => u.id === req.user?.id);
    if (!ticket || !user) {
      res.status(404).json({ error: 'Ticket or user not found.' });
      return;
    }
    if (user.role === 'customer' && ticket.userId !== user.id) {
      res.status(403).json({ error: 'Cannot reply to another customer ticket.' });
      return;
    }
    const message = String(req.body?.message ?? '').trim();
    if (!message) {
      res.status(400).json({ error: 'Reply message cannot be empty.' });
      return;
    }
    const now = new Date().toISOString();
    ticket.replies.push({
      id: `rep-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      message,
      createdAt: now,
    });
    if (user.role !== 'customer' && ticket.status === 'OPEN') {
      ticket.status = 'IN_PROGRESS';
    }
    ticket.updatedAt = now;

    if (user.role !== 'customer' && ticket.userId > 0) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: ticket.userId,
        title: `Specialist Reply on ${ticket.id}`,
        body: `${user.name} responded: "${message.slice(0, 80)}"`,
        type: 'ticket',
        read: false,
        createdAt: now,
      });
      appendEmailLog(db, {
        to: ticket.customerEmail,
        subject: `[AquaSalivacare Care] New Reply on ${ticket.id}`,
        template: 'TICKET_UPDATE',
        status: 'DELIVERED',
        summary: `${user.name}: ${message.slice(0, 70)}`,
      });
    }
    saveDb(db);
    res.json({ ticket });
  });

  app.patch('/api/tickets/:id/status', authenticateToken, requireRoles('admin', 'support'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const ticket = db.tickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    const status = req.body?.status as TicketStatus;
    const valid: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!valid.includes(status)) {
      res.status(400).json({ error: 'Invalid ticket status.' });
      return;
    }
    ticket.status = status;
    ticket.updatedAt = new Date().toISOString();
    appendAuditLog(db, {
      actorEmail: req.user?.email ?? 'staff',
      actorRole: req.user?.role ?? 'support',
      action: 'TICKET_STATUS_CHANGE',
      target: ticket.id,
      detail: `Marked ticket ${status}.`,
    });
    saveDb(db);
    res.json({ ticket });
  });

  // --- Notifications ---
  app.get('/api/notifications', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    const list = db.notifications.filter((n) => n.userId === req.user?.id);
    res.json({ notifications: list });
  });

  app.post('/api/notifications/read', authenticateToken, (req: AuthedRequest, res) => {
    const db = loadDb();
    for (const notif of db.notifications) {
      if (notif.userId === req.user?.id) {
        notif.read = true;
      }
    }
    saveDb(db);
    res.json({ success: true });
  });

  // --- Admin Analytics, RBAC, Settings, Archiving & Master Reports ---
  app.get('/api/admin/stats', authenticateToken, requireRoles('admin', 'support'), (_req, res) => {
    const db = loadDb();
    const report = generateSalesReport({
      orders: db.orders,
      archivedOrders: db.archivedOrders,
      users: db.users.map(sanitizeUser),
      tickets: db.tickets,
      products: db.products,
      lowStockMargin: db.settings.lowStockMargin,
    });
    res.json({
      stats: {
        users: db.users.length,
        orders: db.orders.length,
        tickets: db.tickets.length,
        revenue: report.revenue,
      },
      report,
    });
  });

  app.get('/api/admin/reports/sales.csv', authenticateToken, requireRoles('admin', 'support'), (_req, res) => {
    const db = loadDb();
    const header = 'OrderID,Date,CustomerName,CustomerEmail,PaymentMethod,PaymentID,Status,Subtotal,Shipping,Tax,Total\n';
    const combinedOrders = [...db.orders, ...db.archivedOrders];
    const rows = combinedOrders
      .map((o) =>
        [
          o.id,
          o.createdAt,
          o.customerName,
          o.customerEmail,
          o.shipping.paymentMethod,
          o.paymentId ?? '',
          o.status,
          o.subtotal.toFixed(2),
          o.shippingFee.toFixed(2),
          o.tax.toFixed(2),
          o.total.toFixed(2),
        ]
          .map(csvCell)
          .join(',')
      )
      .join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="aquasalivacare-sales-report.csv"');
    res.send(header + rows);
  });

  app.patch('/api/admin/settings', authenticateToken, requireRoles('admin', 'support'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const now = new Date().toISOString();
    let archivedCount = 0;

    if (typeof req.body?.lowStockMargin === 'number' && Number.isFinite(req.body.lowStockMargin)) {
      const nextMargin = Math.max(1, Math.min(10000, Math.floor(req.body.lowStockMargin)));
      db.settings.lowStockMargin = nextMargin;
      appendAuditLog(db, {
        actorEmail: req.user?.email ?? 'admin',
        actorRole: req.user?.role ?? 'admin',
        action: 'INVENTORY_MARGIN_UPDATED',
        target: 'AdminSettings',
        detail: `Updated inventory low-stock margin line to ${nextMargin} units.`,
      });
      for (const product of db.products) {
        triggerLowStockAlertIfNeeded(db, product, now);
      }
    }

    if (typeof req.body?.autoArchiveCustomers === 'boolean') {
      db.settings.autoArchiveCustomers = req.body.autoArchiveCustomers;
      appendAuditLog(db, {
        actorEmail: req.user?.email ?? 'admin',
        actorRole: req.user?.role ?? 'admin',
        action: 'AUTO_ARCHIVE_OPTION_UPDATED',
        target: 'AdminSettings',
        detail: `Set Auto-Archive Customer Details & Clear Orders Menu to ${db.settings.autoArchiveCustomers ? 'ENABLED' : 'DISABLED'}.`,
      });

      if (db.settings.autoArchiveCustomers && db.orders.length > 0) {
        const snapshot = [...db.orders];
        archivedCount = snapshot.length;
        for (const order of snapshot) {
          archiveOrderRecord(
            db,
            order,
            req.user?.email ?? 'admin',
            req.user?.role ?? 'admin',
            now
          );
        }
      }
    }

    saveDb(db);
    res.json({
      settings: db.settings,
      archivedCount,
      orders: db.orders,
      customerRecords: db.customerRecords,
      lowStockAlerts: getLowStockAlerts(db.products, db.settings.lowStockMargin),
    });
  });

  app.post('/api/admin/orders/:id/archive', authenticateToken, requireRoles('admin', 'support'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found in active Orders menu.' });
      return;
    }
    const now = new Date().toISOString();
    archiveOrderRecord(db, order, req.user?.email ?? 'admin', req.user?.role ?? 'admin', now);
    saveDb(db);
    res.json({
      success: true,
      archivedOrderId: order.id,
      customerRecords: db.customerRecords,
      orders: db.orders,
    });
  });

  app.post('/api/admin/cache/clear-orders-payments', authenticateToken, requireRoles('admin'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const prevOrders = db.orders.length;
    const prevPayments = db.payments.length;
    db.orders = [];
    db.archivedOrders = [];
    db.payments = [];
    appendAuditLog(db, {
      actorEmail: req.user?.email ?? 'admin',
      actorRole: 'admin',
      action: 'ORDERS_PAYMENTS_CACHE_CLEARED',
      target: 'DatabaseState',
      detail: `Cleared ${prevOrders} active order(s) and ${prevPayments} payment record(s) from cache.`,
    });
    saveDb(db);
    res.json({ success: true, orders: db.orders, payments: db.payments });
  });

  app.get('/api/admin/customer-records/download', authenticateToken, requireRoles('admin', 'support'), (req, res) => {
    const db = loadDb();
    syncOperationalFiles(db);
    const format = String(req.query.format ?? 'csv').toLowerCase();
    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="aquasalivacare-customer-records.json"');
      res.sendFile(CUSTOMER_RECORDS_JSON_FILE);
      return;
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="aquasalivacare-customer-records.csv"');
    res.sendFile(CUSTOMER_RECORDS_CSV_FILE);
  });

  app.get('/api/admin/master-report/download', authenticateToken, requireRoles('admin', 'support'), (req, res) => {
    const db = loadDb();
    syncOperationalFiles(db);
    const format = String(req.query.format ?? 'txt').toLowerCase();
    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="aquasalivacare-operations-report.json"');
      res.sendFile(MASTER_REPORT_JSON_FILE);
      return;
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="aquasalivacare-operations-report.txt"');
    res.sendFile(MASTER_REPORT_TXT_FILE);
  });

  app.get('/api/admin/users', authenticateToken, requireRoles('admin', 'support'), (_req, res) => {
    const db = loadDb();
    res.json({ users: db.users.map(sanitizeUser) });
  });

  app.patch('/api/admin/users/:id/role', authenticateToken, requireRoles('admin'), (req: AuthedRequest, res) => {
    const db = loadDb();
    const target = db.users.find((u) => u.id === Number(req.params.id));
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const role = req.body?.role as Role;
    if (!['customer', 'support', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role.' });
      return;
    }
    target.role = role;
    appendAuditLog(db, {
      actorEmail: req.user?.email ?? 'admin',
      actorRole: 'admin',
      action: 'RBAC_ROLE_UPDATE',
      target: target.email,
      detail: `Assigned RBAC role: ${role}.`,
    });
    saveDb(db);
    res.json({ user: sanitizeUser(target) });
  });

  app.get('/api/admin/enterprise', authenticateToken, requireRoles('admin', 'support'), (_req, res) => {
    const db = loadDb();
    const brandStore = loadBrandStore();
    const masterReport = getOperationalReport(db);
    const lowStockAlerts = getLowStockAlerts(db.products, db.settings.lowStockMargin);
    res.json({
      payments: db.payments,
      emailLogs: db.emailLogs,
      auditLogs: db.auditLogs,
      uploads: db.uploads,
      settings: db.settings,
      lowStockAlerts,
      customerRecords: db.customerRecords,
      masterReport,
      inquiries: brandStore.inquiries,
      reviews: brandStore.reviews,
      newsletterCount: brandStore.newsletter.length,
      deployment: {
        environment: process.env.NODE_ENV || 'development',
        nodeVersion: process.version,
        port: PORT,
        uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
        databaseEngine: 'JSON Persistent Store + Self-Updating Operational Files (data/store.json)',
        operationalFiles: {
          customerRecordsJson: 'data/customer-records.json',
          customerRecordsCsv: 'data/customer-records.csv',
          masterReportJson: 'data/operations-report.json',
          masterReportTxt: 'data/operations-report.txt',
        },
        securityModules: {
          jwtSessionInMemory: true,
          bcryptPasswordHashing: true,
          adminPasscodeEnvConfigured: Boolean(process.env.ADMIN_PASSCODE),
          rateLimiterWindow: '15m / 600 req',
          uploadPathConfinement: true,
          rbacGuardActive: true,
        },
      },
    });
  });

  // Error handler for clean JSON responses on malformed requests
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Request failed.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src/assets')));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AquaSalivacare enterprise platform running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
