import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  buildMasterOperationsReport,
  calculateSlaDeadline,
  DEFAULT_LOW_STOCK_MARGIN,
  formatCustomerRecordsCsv,
  formatMasterReportText,
  type AdminSettings,
  type AuditLogEntry,
  type CustomerRecordEntry,
  type EmailNotificationRecord,
  type MasterOperationsReport,
  type NotificationItem,
  type Order,
  type PaymentTransaction,
  type Product,
  type Role,
  type Ticket,
  type UploadedEvidence,
  type UserProfile,
} from '../src/lib/commerce.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface DatabaseState {
  schemaVersion: number;
  users: StoredUser[];
  products: Product[];
  orders: Order[];
  archivedOrders: Order[];
  customerRecords: CustomerRecordEntry[];
  payments: PaymentTransaction[];
  tickets: Ticket[];
  uploads: UploadedEvidence[];
  notifications: NotificationItem[];
  emailLogs: EmailNotificationRecord[];
  auditLogs: AuditLogEntry[];
  settings: AdminSettings;
  adminPasscodeHash: string;
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const DB_FILE = path.join(DATA_DIR, 'store.json');
export const CUSTOMER_RECORDS_JSON_FILE = path.join(DATA_DIR, 'customer-records.json');
export const CUSTOMER_RECORDS_CSV_FILE = path.join(DATA_DIR, 'customer-records.csv');
export const MASTER_REPORT_JSON_FILE = path.join(DATA_DIR, 'operations-report.json');
export const MASTER_REPORT_TXT_FILE = path.join(DATA_DIR, 'operations-report.txt');

const CURRENT_SCHEMA_VERSION = 2;
// Pre-computed bcrypt hash for default Admin Console unlock passcode
const DEFAULT_ADMIN_PASSCODE_HASH = '$2b$08$6iobUz3M7v.TJUwM5YqoZeyl6FlCAOUwkE/CckQ0pYR4Vn9nBXZnq';

export const FLAGSHIP_PRODUCT_IMAGE = '/src/assets/images/aquasaliva_hero_bottle_1796450133778.jpg';

function createFlagshipProduct(): Product {
  return {
    id: 'prod-aquasaliva-flagship',
    sku: 'AQS-FLAG-500',
    name: 'AquaSalivacare All-Rounder Oral Rinse',
    subtitle: 'Balanced Complete Daily Oral Care · Standard 500 ml',
    category: 'Daily Rinse',
    volume: '500 ml / 16.9 fl oz',
    price: 28,
    stock: 46,
    image: FLAGSHIP_PRODUCT_IMAGE,
    keyActives: ['Zinc Ion & Xylitol Complex', 'Plant-Derived Glycerin', '0% Alcohol Botanical Base'],
    description:
      'Our signature AquaSalivacare all-rounder formulation designed for morning and evening 30-second swishing to support complete daily breath, hydration balance, gum comfort, and enamel harmony.',
    clinicalNote: 'Alcohol-free · Neutral pH daily maintenance formula.',
  };
}

function createSeedState(): DatabaseState {
  const now = new Date().toISOString();
  const demoCustomerHash = bcrypt.hashSync('Customer123!', 8);
  const demoSupportHash = bcrypt.hashSync('Support123!', 8);
  const demoAdminHash = bcrypt.hashSync('Admin123!', 8);

  const users: StoredUser[] = [
    {
      id: 1,
      name: 'Claire Bennett',
      email: 'claire@aquasalivacare.com',
      role: 'customer',
      phone: '+1 (415) 890-4120',
      address: '742 Evergreen Terrace, Apt 4B',
      city: 'San Francisco',
      postalCode: '94107',
      emailAlerts: true,
      createdAt: '2026-10-04T09:15:00.000Z',
      passwordHash: demoCustomerHash,
    },
    {
      id: 2,
      name: 'Marcus Vance',
      email: 'care@aquasalivacare.com',
      role: 'support',
      phone: '+1 (415) 890-1002',
      address: 'AquaSalivacare Customer Care Desk',
      city: 'San Francisco',
      postalCode: '94103',
      emailAlerts: true,
      createdAt: '2026-09-12T08:00:00.000Z',
      passwordHash: demoSupportHash,
    },
    {
      id: 3,
      name: 'MUHAMMAD REHAN ASHFAQ',
      email: 'ops@aquasalivacare.com',
      role: 'admin',
      phone: '+1 (415) 890-9000',
      address: 'AquaSalivacare Formulation & Operations HQ',
      city: 'San Francisco',
      postalCode: '94103',
      emailAlerts: true,
      createdAt: '2026-09-01T08:00:00.000Z',
      passwordHash: demoAdminHash,
    },
    {
      id: 4,
      name: 'Daniel Park',
      email: 'dpark@pacificdental.org',
      role: 'customer',
      phone: '+1 (206) 441-7782',
      address: '1208 Pine St, Suite 300',
      city: 'Seattle',
      postalCode: '98101',
      emailAlerts: true,
      createdAt: '2026-10-19T16:40:00.000Z',
      passwordHash: demoCustomerHash,
    },
  ];

  const products: Product[] = [createFlagshipProduct()];

  const tickets: Ticket[] = [
    {
      id: 'TKT-301',
      userId: 1,
      customerName: 'Claire Bennett',
      customerEmail: 'claire@aquasalivacare.com',
      category: 'Formula Reaction',
      subject: 'Daily 30-second swishing schedule with orthodontic aligners',
      description:
        'Can I use AquaSalivacare right before reinserting clear aligners in the morning and evening?',
      priority: 'MEDIUM',
      status: 'OPEN',
      slaTargetLabel: '24h',
      slaDeadline: calculateSlaDeadline(now, 'MEDIUM'),
      evidenceIds: [],
      replies: [],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'aud-1',
      actorEmail: 'ops@aquasalivacare.com',
      actorRole: 'admin',
      action: 'SYSTEM_SEED_INIT',
      target: 'DatabaseState',
      detail:
        'Initialized AquaSalivacare flagship catalog, cleared orders/payments cache, and enabled self-updating operational report files under MUHAMMAD REHAN ASHFAQ.',
      createdAt: now,
    },
  ];

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    users,
    products,
    orders: [],
    archivedOrders: [],
    customerRecords: [],
    payments: [],
    tickets,
    uploads: [],
    notifications: [],
    emailLogs: [],
    auditLogs,
    settings: {
      autoArchiveCustomers: false,
      lowStockMargin: DEFAULT_LOW_STOCK_MARGIN,
    },
    adminPasscodeHash: DEFAULT_ADMIN_PASSCODE_HASH,
  };
}

export function getAdminUser(db: DatabaseState): StoredUser | undefined {
  return db.users.find((u) => u.role === 'admin') ?? db.users[0];
}

export function getOperationalReport(state: DatabaseState): MasterOperationsReport {
  const adminUser = getAdminUser(state);
  return buildMasterOperationsReport({
    adminName: adminUser?.name ?? 'MUHAMMAD REHAN ASHFAQ',
    lowStockMargin: state.settings?.lowStockMargin ?? DEFAULT_LOW_STOCK_MARGIN,
    autoArchiveCustomers: Boolean(state.settings?.autoArchiveCustomers),
    activeOrders: state.orders,
    archivedOrders: state.archivedOrders,
    customerRecords: state.customerRecords,
    payments: state.payments,
    tickets: state.tickets,
    products: state.products,
  });
}

export function syncOperationalFiles(state: DatabaseState): MasterOperationsReport {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(
    CUSTOMER_RECORDS_JSON_FILE,
    JSON.stringify(state.customerRecords, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    CUSTOMER_RECORDS_CSV_FILE,
    formatCustomerRecordsCsv(state.customerRecords),
    'utf8'
  );

  const report = getOperationalReport(state);
  fs.writeFileSync(MASTER_REPORT_JSON_FILE, JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(MASTER_REPORT_TXT_FILE, formatMasterReportText(report), 'utf8');
  return report;
}

let cachedState: DatabaseState | null = null;

export function loadDb(): DatabaseState {
  if (cachedState) {
    return cachedState;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      const needsV2Migration =
        parsed.schemaVersion !== CURRENT_SCHEMA_VERSION ||
        (Array.isArray(parsed.users) &&
          parsed.users.some(
            (u) =>
              (typeof u.email === 'string' &&
                (u.email.includes('bioremineralize.com') || u.email.includes('oraveloralcare.com'))) ||
              u.name === 'Elena Rostova'
          )) ||
        (Array.isArray(parsed.products) && parsed.products.some((p) => p.id.includes('oravel')));

      if (
        !needsV2Migration &&
        parsed &&
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.orders) &&
        Array.isArray(parsed.tickets)
      ) {
        const seed = createSeedState();
        cachedState = {
          schemaVersion: CURRENT_SCHEMA_VERSION,
          users: parsed.users.map((u) =>
            u.role === 'admin' ? { ...u, name: 'MUHAMMAD REHAN ASHFAQ' } : u
          ),
          products: parsed.products.length > 0 ? parsed.products : seed.products,
          orders: parsed.orders,
          archivedOrders: Array.isArray(parsed.archivedOrders) ? parsed.archivedOrders : [],
          customerRecords: Array.isArray(parsed.customerRecords) ? parsed.customerRecords : [],
          payments: Array.isArray(parsed.payments) ? parsed.payments : [],
          tickets: parsed.tickets,
          uploads: Array.isArray(parsed.uploads) ? parsed.uploads : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          emailLogs: Array.isArray(parsed.emailLogs) ? parsed.emailLogs : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : seed.auditLogs,
          settings: {
            autoArchiveCustomers: Boolean(parsed.settings?.autoArchiveCustomers),
            lowStockMargin:
              typeof parsed.settings?.lowStockMargin === 'number' &&
              parsed.settings.lowStockMargin > 0
                ? Math.floor(parsed.settings.lowStockMargin)
                : DEFAULT_LOW_STOCK_MARGIN,
          },
          adminPasscodeHash:
            typeof parsed.adminPasscodeHash === 'string' && parsed.adminPasscodeHash
              ? parsed.adminPasscodeHash
              : DEFAULT_ADMIN_PASSCODE_HASH,
        };
        syncOperationalFiles(cachedState);
        return cachedState;
      }
    } catch {
      // Fall back to fresh v2 seed if corrupted
    }
  }
  cachedState = createSeedState();
  saveDb(cachedState);
  return cachedState;
}

export function saveDb(state: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  state.schemaVersion = CURRENT_SCHEMA_VERSION;
  cachedState = state;
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf8');
  syncOperationalFiles(state);
}

export function verifyAdminPasscode(submittedPasscode: string, db: DatabaseState): boolean {
  const candidate = submittedPasscode.trim();
  if (!candidate) return false;
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(a, b);
  }
  return bcrypt.compareSync(candidate, db.adminPasscodeHash || DEFAULT_ADMIN_PASSCODE_HASH);
}

export function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _passwordHash, ...profile } = user;
  return profile;
}

export function hasRole(role: Role, allowed: Role[]): boolean {
  return allowed.includes(role);
}
