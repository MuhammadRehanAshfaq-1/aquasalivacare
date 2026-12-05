export type Role = 'customer' | 'support' | 'admin';

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export type PaymentMethod = 'CARD' | 'COD' | 'CLINIC_INVOICE';

export type PaymentStatus = 'AUTHORIZED' | 'CAPTURED' | 'PENDING_COD' | 'INVOICED' | 'FAILED';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  emailAlerts: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: 'Daily Rinse' | 'Whitening' | 'Sensitive Care' | 'Travel & Refill' | 'Sets & Bundles';
  volume: string;
  price: number;
  stock: number;
  image: string;
  keyActives: string[];
  description: string;
  clinicalNote: string;
}

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
  volume: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  category: Product['category'];
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  paymentId?: string;
  cardLast4?: string;
  invoiceEntity?: string;
}

export interface PaymentTransaction {
  id: string;
  orderId?: string;
  userId: number;
  customerEmail: string;
  method: PaymentMethod;
  amount: number;
  currency: 'USD';
  status: PaymentStatus;
  cardBrand?: string;
  cardLast4?: string;
  invoiceEntity?: string;
  gatewayRef: string;
  createdAt: string;
}

export interface Order {
  id: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  paymentId?: string;
  paymentIds?: string[];
  paymentStatus?: PaymentStatus;
  clientIp?: string;
  shipping: ShippingDetails;
  createdAt: string;
  updatedAt: string;
}

export interface UploadedEvidence {
  id: string;
  name: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  uploadedByUserId: number;
}

export interface TicketReply {
  id: string;
  authorId: number;
  authorName: string;
  authorRole: Role;
  message: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  orderId?: string;
  category: 'Order Issue' | 'Damaged Bottle' | 'Formula Reaction' | 'Billing & Refund' | 'Subscription';
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  slaTargetLabel: string;
  slaDeadline: string;
  evidenceIds: string[];
  evidenceFiles?: UploadedEvidence[];
  replies: TicketReply[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: number;
  title: string;
  body: string;
  type: 'order' | 'ticket' | 'inventory' | 'system';
  read: boolean;
  createdAt: string;
}

export interface EmailNotificationRecord {
  id: string;
  to: string;
  subject: string;
  template:
    | 'ORDER_CONFIRMATION'
    | 'PAYMENT_RECEIPT'
    | 'ORDER_STATUS'
    | 'TICKET_UPDATE'
    | 'LOW_STOCK_ALERT'
    | 'SYSTEM_SECURITY';
  status: 'QUEUED' | 'DELIVERED';
  summary: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: Role | 'system';
  action: string;
  target: string;
  detail: string;
  createdAt: string;
}

export interface CustomerRecordEntry {
  id: string;
  customerKey: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  lastOrderId: string;
  orderIds: string[];
  totalOrdersCount: number;
  totalSpent: number;
  lastPaymentId?: string;
  lastPaymentMethod: PaymentMethod;
  lastItemsSummary: string;
  archivedAt: string;
  updatedAt: string;
}

export interface AdminSettings {
  autoArchiveCustomers: boolean;
  lowStockMargin: number;
}

export interface LowStockAlertItem {
  productId: string;
  sku: string;
  name: string;
  stock: number;
  marginLine: number;
  severity: 'OUT_OF_STOCK' | 'LOW_STOCK';
}

export interface MasterOperationsReport {
  generatedAt: string;
  brand: string;
  adminName: string;
  settings: AdminSettings;
  summary: {
    complaintsCount: number;
    openComplaintsCount: number;
    activeOrdersCount: number;
    archivedOrdersCount: number;
    totalOrdersCount: number;
    archivedCustomersCount: number;
    paymentsCount: number;
    totalPaymentsAmount: number;
    inventorySkusCount: number;
    totalUnitsInStock: number;
    lowStockAlertsCount: number;
  };
  complaints: Ticket[];
  orders: {
    active: Order[];
    archived: Order[];
  };
  customerRecords: CustomerRecordEntry[];
  payments: PaymentTransaction[];
  inventory: Array<
    Product & {
      lowStockMargin: number;
      belowMargin: boolean;
    }
  >;
  lowStockAlerts: LowStockAlertItem[];
}

export const DEFAULT_LOW_STOCK_MARGIN = 10;
export const FREE_SHIPPING_THRESHOLD = 45;
export const STANDARD_SHIPPING_FEE = 6.5;
export const TAX_RATE = 0.08;

export const SLA_HOURS: Record<TicketPriority, number> = {
  LOW: 72,
  MEDIUM: 24,
  HIGH: 8,
  CRITICAL: 1,
};

export const SLA_LABELS: Record<TicketPriority, string> = {
  LOW: '72h',
  MEDIUM: '24h',
  HIGH: '8h',
  CRITICAL: '1h',
};

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateCartSummary(items: Pick<CartItem, 'price' | 'quantity'>[]): {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  amountToFreeShipping: number;
} {
  const validItems = items.filter((item) => item.quantity > 0 && item.price >= 0);
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(
    validItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const tax = roundCurrency(subtotal * TAX_RATE);
  const total = roundCurrency(subtotal + shippingFee + tax);
  const amountToFreeShipping =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : roundCurrency(FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    shippingFee,
    tax,
    total,
    amountToFreeShipping,
  };
}

export function validatePaymentInput(input: {
  method: PaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  invoiceEntity?: string;
}): {
  valid: boolean;
  error?: string;
  cardLast4?: string;
  cardBrand?: string;
} {
  if (input.method === 'COD') {
    return { valid: true };
  }

  if (input.method === 'CLINIC_INVOICE') {
    const entity = (input.invoiceEntity ?? '').trim();
    if (entity.length < 3) {
      return { valid: false, error: 'Please provide the clinic or corporate billing entity name.' };
    }
    return { valid: true };
  }

  const digits = (input.cardNumber ?? '').replace(/\D/g, '');
  if (digits.length < 12 || digits.length > 19) {
    return { valid: false, error: 'Enter a valid 12–19 digit payment card number.' };
  }

  const expiry = (input.cardExpiry ?? '').trim();
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    return { valid: false, error: 'Enter card expiry in MM/YY format.' };
  }

  const cvc = (input.cardCvc ?? '').replace(/\D/g, '');
  if (cvc.length < 3 || cvc.length > 4) {
    return { valid: false, error: 'Enter a valid 3 or 4 digit security code.' };
  }

  let cardBrand = 'Card';
  if (digits.startsWith('4')) cardBrand = 'Visa';
  else if (/^5[1-5]/.test(digits)) cardBrand = 'Mastercard';
  else if (/^3[47]/.test(digits)) cardBrand = 'Amex';

  return {
    valid: true,
    cardLast4: digits.slice(-4),
    cardBrand,
  };
}

export function addStock(currentStock: number, quantity: number): number {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Restock quantity must be a positive integer.');
  }
  return currentStock + quantity;
}

export function deductStock(currentStock: number, quantity: number): number {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Deduction quantity must be a positive integer.');
  }
  if (quantity > currentStock) {
    throw new Error(`Insufficient stock: requested ${quantity}, available ${currentStock}.`);
  }
  return currentStock - quantity;
}

export function getLowStockAlerts(
  products: Product[],
  marginLine: number = DEFAULT_LOW_STOCK_MARGIN
): LowStockAlertItem[] {
  const safeMargin = Number.isFinite(marginLine) && marginLine > 0 ? Math.floor(marginLine) : 1;
  return products
    .filter((p) => p.stock < safeMargin)
    .map((p) => ({
      productId: p.id,
      sku: p.sku,
      name: p.name,
      stock: p.stock,
      marginLine: safeMargin,
      severity: p.stock <= 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
    }));
}

export function calculateSlaDeadline(createdAtIso: string, priority: TicketPriority): string {
  const created = new Date(createdAtIso).getTime();
  const hours = SLA_HOURS[priority];
  return new Date(created + hours * 60 * 60 * 1000).toISOString();
}

export function formatSlaRemaining(deadlineIso: string, nowMs: number = Date.now()): {
  label: string;
  breached: boolean;
} {
  const diffMs = new Date(deadlineIso).getTime() - nowMs;
  if (diffMs <= 0) {
    const overdueMinutes = Math.abs(Math.floor(diffMs / 60000));
    const hours = Math.floor(overdueMinutes / 60);
    const mins = overdueMinutes % 60;
    return {
      label: hours > 0 ? `${hours}h ${mins}m overdue` : `${mins}m overdue`,
      breached: true,
    };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return {
    label: hours > 0 ? `${hours}h ${mins}m remaining` : `${mins}m remaining`,
    breached: false,
  };
}

export interface CustomerDashboardExport {
  exportedAt: string;
  brand: string;
  account: Pick<UserProfile, 'id' | 'name' | 'email' | 'role' | 'phone' | 'address' | 'city' | 'postalCode'>;
  summary: {
    totalOrders: number;
    totalSpent: number;
    openTickets: number;
    unreadNotifications: number;
  };
  orders: Order[];
  payments: PaymentTransaction[];
  tickets: Ticket[];
  notifications: NotificationItem[];
}

export function buildCustomerDashboardExport(params: {
  user: UserProfile;
  orders: Order[];
  payments: PaymentTransaction[];
  tickets: Ticket[];
  notifications: NotificationItem[];
  exportedAt?: string;
}): CustomerDashboardExport {
  const activeOrders = params.orders.filter((o) => o.status !== 'CANCELLED');
  const totalSpent = roundCurrency(activeOrders.reduce((sum, o) => sum + o.total, 0));
  const openTickets = params.tickets.filter(
    (t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS'
  ).length;
  const unreadNotifications = params.notifications.filter((n) => !n.read).length;

  return {
    exportedAt: params.exportedAt ?? new Date().toISOString(),
    brand: 'AquaSalivacare',
    account: {
      id: params.user.id,
      name: params.user.name,
      email: params.user.email,
      role: params.user.role,
      phone: params.user.phone,
      address: params.user.address,
      city: params.user.city,
      postalCode: params.user.postalCode,
    },
    summary: {
      totalOrders: params.orders.length,
      totalSpent,
      openTickets,
      unreadNotifications,
    },
    orders: params.orders,
    payments: params.payments,
    tickets: params.tickets,
    notifications: params.notifications,
  };
}

function escapeCsvField(val: unknown): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function formatCustomerExportCsv(exportData: CustomerDashboardExport): string {
  const lines: string[] = [
    'RecordType,ID,Date,TitleOrSummary,Status,AmountUSD',
  ];

  for (const order of exportData.orders) {
    const summary = order.items.map((i) => `${i.name} x${i.quantity}`).join('; ');
    lines.push(
      [
        'ORDER',
        order.id,
        order.createdAt,
        summary,
        order.status,
        order.total.toFixed(2),
      ]
        .map(escapeCsvField)
        .join(',')
    );
  }

  for (const pay of exportData.payments) {
    lines.push(
      [
        'PAYMENT',
        pay.id,
        pay.createdAt,
        `${pay.method} (${pay.gatewayRef})`,
        pay.status,
        pay.amount.toFixed(2),
      ]
        .map(escapeCsvField)
        .join(',')
    );
  }

  for (const ticket of exportData.tickets) {
    lines.push(
      [
        'TICKET',
        ticket.id,
        ticket.createdAt,
        `${ticket.category}: ${ticket.subject}`,
        `${ticket.status} (${ticket.priority})`,
        '0.00',
      ]
        .map(escapeCsvField)
        .join(',')
    );
  }

  return lines.join('\n');
}

export function upsertCustomerRecord(
  records: CustomerRecordEntry[],
  order: Order,
  archivedAtIso: string = new Date().toISOString()
): CustomerRecordEntry[] {
  const customerKey = (order.shipping?.email || order.customerEmail || order.customerName)
    .trim()
    .toLowerCase();
  const itemsSummary = order.items.map((i) => `${i.name} x${i.quantity}`).join('; ');
  const existingIndex = records.findIndex((r) => r.customerKey === customerKey);

  if (existingIndex === -1) {
    const created: CustomerRecordEntry = {
      id: `CUST-${1001 + records.length}`,
      customerKey,
      userId: order.userId,
      customerName: order.shipping?.fullName || order.customerName,
      customerEmail: order.shipping?.email || order.customerEmail,
      phone: order.shipping?.phone ?? '',
      address: order.shipping?.address ?? '',
      city: order.shipping?.city ?? '',
      postalCode: order.shipping?.postalCode ?? '',
      lastOrderId: order.id,
      orderIds: [order.id],
      totalOrdersCount: 1,
      totalSpent: roundCurrency(order.status === 'CANCELLED' ? 0 : order.total),
      lastPaymentId: order.paymentId,
      lastPaymentMethod: order.shipping?.paymentMethod ?? 'CARD',
      lastItemsSummary: itemsSummary,
      archivedAt: archivedAtIso,
      updatedAt: archivedAtIso,
    };
    return [created, ...records];
  }

  const prev = records[existingIndex];
  const alreadyRecordedOrder = prev.orderIds.includes(order.id);
  const nextOrderIds = alreadyRecordedOrder ? prev.orderIds : [...prev.orderIds, order.id];
  const nextSpent = alreadyRecordedOrder
    ? prev.totalSpent
    : roundCurrency(prev.totalSpent + (order.status === 'CANCELLED' ? 0 : order.total));

  const updated: CustomerRecordEntry = {
    ...prev,
    userId: order.userId || prev.userId,
    customerName: order.shipping?.fullName || order.customerName || prev.customerName,
    customerEmail: order.shipping?.email || order.customerEmail || prev.customerEmail,
    phone: order.shipping?.phone || prev.phone,
    address: order.shipping?.address || prev.address,
    city: order.shipping?.city || prev.city,
    postalCode: order.shipping?.postalCode || prev.postalCode,
    lastOrderId: order.id,
    orderIds: nextOrderIds,
    totalOrdersCount: nextOrderIds.length,
    totalSpent: nextSpent,
    lastPaymentId: order.paymentId ?? prev.lastPaymentId,
    lastPaymentMethod: order.shipping?.paymentMethod ?? prev.lastPaymentMethod,
    lastItemsSummary: itemsSummary || prev.lastItemsSummary,
    updatedAt: archivedAtIso,
  };

  const nextList = [...records];
  nextList.splice(existingIndex, 1);
  return [updated, ...nextList];
}

export function formatCustomerRecordsCsv(records: CustomerRecordEntry[]): string {
  const header =
    'CustomerRecordID,Name,Email,Phone,Address,City,PostalCode,OrderIDs,TotalOrders,TotalSpentUSD,LastPaymentMethod,LastPaymentID,LastItems,ArchivedAt,UpdatedAt\n';
  const rows = records
    .map((r) =>
      [
        r.id,
        r.customerName,
        r.customerEmail,
        r.phone,
        r.address,
        r.city,
        r.postalCode,
        r.orderIds.join(' | '),
        r.totalOrdersCount,
        r.totalSpent.toFixed(2),
        r.lastPaymentMethod,
        r.lastPaymentId ?? '',
        r.lastItemsSummary,
        r.archivedAt,
        r.updatedAt,
      ]
        .map(escapeCsvField)
        .join(',')
    )
    .join('\n');
  return header + rows;
}

export function buildMasterOperationsReport(params: {
  adminName: string;
  lowStockMargin: number;
  autoArchiveCustomers: boolean;
  activeOrders: Order[];
  archivedOrders: Order[];
  customerRecords: CustomerRecordEntry[];
  payments: PaymentTransaction[];
  tickets: Ticket[];
  products: Product[];
  generatedAt?: string;
}): MasterOperationsReport {
  const generatedAt = params.generatedAt ?? new Date().toISOString();
  const safeMargin =
    Number.isFinite(params.lowStockMargin) && params.lowStockMargin > 0
      ? Math.floor(params.lowStockMargin)
      : DEFAULT_LOW_STOCK_MARGIN;
  const lowStockAlerts = getLowStockAlerts(params.products, safeMargin);
  const openComplaintsCount = params.tickets.filter(
    (t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS'
  ).length;
  const totalPaymentsAmount = roundCurrency(
    params.payments.reduce((sum, p) => sum + p.amount, 0)
  );
  const totalUnitsInStock = params.products.reduce((sum, p) => sum + p.stock, 0);

  return {
    generatedAt,
    brand: 'AquaSalivacare',
    adminName: params.adminName,
    settings: {
      autoArchiveCustomers: params.autoArchiveCustomers,
      lowStockMargin: safeMargin,
    },
    summary: {
      complaintsCount: params.tickets.length,
      openComplaintsCount,
      activeOrdersCount: params.activeOrders.length,
      archivedOrdersCount: params.archivedOrders.length,
      totalOrdersCount: params.activeOrders.length + params.archivedOrders.length,
      archivedCustomersCount: params.customerRecords.length,
      paymentsCount: params.payments.length,
      totalPaymentsAmount,
      inventorySkusCount: params.products.length,
      totalUnitsInStock,
      lowStockAlertsCount: lowStockAlerts.length,
    },
    complaints: params.tickets,
    orders: {
      active: params.activeOrders,
      archived: params.archivedOrders,
    },
    customerRecords: params.customerRecords,
    payments: params.payments,
    inventory: params.products.map((p) => ({
      ...p,
      lowStockMargin: safeMargin,
      belowMargin: p.stock < safeMargin,
    })),
    lowStockAlerts,
  };
}

export function formatMasterReportText(report: MasterOperationsReport): string {
  const lines: string[] = [
    `================================================================`,
    `${report.brand.toUpperCase()} — SELF-UPDATING MASTER OPERATIONS REPORT`,
    `Generated At : ${report.generatedAt}`,
    `Administrator: ${report.adminName}`,
    `Inventory Margin Line: ${report.settings.lowStockMargin} units`,
    `Auto-Archive Customer Option: ${report.settings.autoArchiveCustomers ? 'ENABLED' : 'DISABLED'}`,
    `================================================================`,
    ``,
    `1. SUMMARY`,
    `- Complaints / Support Tickets : ${report.summary.complaintsCount} (${report.summary.openComplaintsCount} open)`,
    `- Active Orders (Orders Menu)  : ${report.summary.activeOrdersCount}`,
    `- Archived Orders              : ${report.summary.archivedOrdersCount}`,
    `- Archived Customer Profiles   : ${report.summary.archivedCustomersCount}`,
    `- Payments Recorded            : ${report.summary.paymentsCount} ($${report.summary.totalPaymentsAmount.toFixed(2)})`,
    `- Inventory SKUs               : ${report.summary.inventorySkusCount} (${report.summary.totalUnitsInStock} total units)`,
    `- Low-Stock Margin Alerts      : ${report.summary.lowStockAlertsCount}`,
    ``,
    `2. INVENTORY & MARGIN ALERTS`,
  ];

  for (const item of report.inventory) {
    lines.push(
      `  [${item.belowMargin ? 'ALERT: BELOW MARGIN' : 'OK'}] ${item.sku} | ${item.name} | Stock: ${item.stock} (Margin: ${item.lowStockMargin}) | $${item.price.toFixed(2)}`
    );
  }

  lines.push(``, `3. COMPLAINTS / SUPPORT TICKETS (${report.complaints.length})`);
  if (report.complaints.length === 0) {
    lines.push(`  (No complaints logged)`);
  } else {
    for (const t of report.complaints) {
      lines.push(
        `  - ${t.id} | ${t.status} | ${t.priority} | ${t.customerName} (${t.customerEmail}) | ${t.category}: ${t.subject}`
      );
    }
  }

  const allOrders = [...report.orders.active, ...report.orders.archived];
  lines.push(``, `4. ORDERS (${allOrders.length} total: ${report.orders.active.length} active, ${report.orders.archived.length} archived)`);
  if (allOrders.length === 0) {
    lines.push(`  (No orders recorded)`);
  } else {
    for (const o of allOrders) {
      const tag = report.orders.archived.some((a) => a.id === o.id) ? 'ARCHIVED' : 'ACTIVE';
      const itemsText = o.items.map((i) => `${i.name} x${i.quantity}`).join(', ');
      lines.push(
        `  - ${o.id} [${tag}/${o.status}] | ${o.customerName} (${o.customerEmail}) | $${o.total.toFixed(2)} | ${itemsText}`
      );
    }
  }

  lines.push(``, `5. PAYMENTS (${report.payments.length})`);
  if (report.payments.length === 0) {
    lines.push(`  (No payments recorded)`);
  } else {
    for (const p of report.payments) {
      lines.push(
        `  - ${p.id} | Order: ${p.orderId ?? 'N/A'} | ${p.method} | ${p.status} | $${p.amount.toFixed(2)} | Ref: ${p.gatewayRef}`
      );
    }
  }

  lines.push(``, `6. AUTO-ARCHIVED CUSTOMER FILE (${report.customerRecords.length})`);
  if (report.customerRecords.length === 0) {
    lines.push(`  (No archived customer details yet)`);
  } else {
    for (const c of report.customerRecords) {
      lines.push(
        `  - ${c.id} | ${c.customerName} (${c.customerEmail}) | ${c.phone} | ${c.address}, ${c.city} ${c.postalCode} | Orders: ${c.orderIds.join(', ')} | Spent: $${c.totalSpent.toFixed(2)}`
      );
    }
  }

  return lines.join('\n');
}

export interface SalesReport {
  revenue: number;
  ordersCount: number;
  customersCount: number;
  avgOrderValue: number;
  openTicketsCount: number;
  lowStockCount: number;
  revenueByCategory: Array<{ category: string; revenue: number; units: number }>;
  ordersByStatus: Record<OrderStatus, number>;
}

export function generateSalesReport(params: {
  orders: Order[];
  archivedOrders?: Order[];
  users: UserProfile[];
  tickets: Ticket[];
  products: Product[];
  lowStockMargin?: number;
}): SalesReport {
  const combinedOrders = [...params.orders, ...(params.archivedOrders ?? [])];
  const activeOrders = combinedOrders.filter((o) => o.status !== 'CANCELLED');
  const revenue = roundCurrency(activeOrders.reduce((sum, order) => sum + order.total, 0));
  const ordersCount = combinedOrders.length;
  const customersCount = params.users.filter((u) => u.role === 'customer').length;
  const avgOrderValue =
    activeOrders.length > 0 ? roundCurrency(revenue / activeOrders.length) : 0;
  const openTicketsCount = params.tickets.filter(
    (t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS'
  ).length;
  const margin = params.lowStockMargin ?? DEFAULT_LOW_STOCK_MARGIN;
  const lowStockCount = params.products.filter((p) => p.stock < margin).length;

  const categoryTotals = new Map<string, { revenue: number; units: number }>();
  for (const order of activeOrders) {
    for (const item of order.items) {
      const cat = item.category || 'Daily Rinse';
      const existing = categoryTotals.get(cat) ?? { revenue: 0, units: 0 };
      categoryTotals.set(cat, {
        revenue: roundCurrency(existing.revenue + item.price * item.quantity),
        units: existing.units + item.quantity,
      });
    }
  }

  const revenueByCategory = Array.from(categoryTotals.entries())
    .map(([category, stats]) => ({
      category,
      revenue: stats.revenue,
      units: stats.units,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const ordersByStatus: Record<OrderStatus, number> = {
    PENDING: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  for (const order of combinedOrders) {
    ordersByStatus[order.status] = (ordersByStatus[order.status] ?? 0) + 1;
  }

  return {
    revenue,
    ordersCount,
    customersCount,
    avgOrderValue,
    openTicketsCount,
    lowStockCount,
    revenueByCategory,
    ordersByStatus,
  };
}

export const ORDER_CONSOLIDATION_WINDOW_MS = 60 * 60 * 1000;

export function normalizeClientIp(rawIp: string | string[] | undefined): string {
  const first = Array.isArray(rawIp) ? rawIp[0] : rawIp;
  if (!first) return 'unknown';
  const candidate = first.split(',')[0].trim();
  if (!candidate) return 'unknown';
  const stripped = candidate.startsWith('::ffff:') ? candidate.slice(7) : candidate;
  if (stripped === '::1') return '127.0.0.1';
  return stripped.toLowerCase();
}

export function mergeOrderItems(
  existingItems: OrderItem[],
  incomingItems: OrderItem[]
): OrderItem[] {
  const merged = new Map<string, OrderItem>();
  for (const item of existingItems) {
    merged.set(item.productId, { ...item });
  }
  for (const item of incomingItems) {
    const existing = merged.get(item.productId);
    if (existing) {
      merged.set(item.productId, {
        ...existing,
        quantity: existing.quantity + item.quantity,
      });
    } else {
      merged.set(item.productId, { ...item });
    }
  }
  return Array.from(merged.values());
}

export function findConsolidatableOrder(
  orders: Order[],
  clientIp: string,
  nowMs: number = Date.now(),
  windowMs: number = ORDER_CONSOLIDATION_WINDOW_MS
): Order | undefined {
  const normalized = normalizeClientIp(clientIp);
  if (!normalized || normalized === 'unknown') return undefined;
  return orders.find((order) => {
    if (order.status !== 'PENDING' && order.status !== 'PROCESSING') {
      return false;
    }
    if (!order.clientIp || normalizeClientIp(order.clientIp) !== normalized) {
      return false;
    }
    const lastTouchedMs = new Date(order.updatedAt || order.createdAt).getTime();
    if (!Number.isFinite(lastTouchedMs)) return false;
    return nowMs - lastTouchedMs <= windowMs;
  });
}


