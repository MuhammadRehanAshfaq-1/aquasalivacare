import type {
  AdminSettings,
  AuditLogEntry,
  CustomerRecordEntry,
  EmailNotificationRecord,
  LowStockAlertItem,
  MasterOperationsReport,
  NotificationItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentTransaction,
  Product,
  Role,
  SalesReport,
  ShippingDetails,
  Ticket,
  TicketPriority,
  TicketStatus,
  UploadedEvidence,
  UserProfile,
} from './commerce';

async function request<T>(
  url: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();
  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return payload as T;
}

export interface EnterprisePayload {
  payments: PaymentTransaction[];
  emailLogs: EmailNotificationRecord[];
  auditLogs: AuditLogEntry[];
  uploads: UploadedEvidence[];
  settings: AdminSettings;
  lowStockAlerts: LowStockAlertItem[];
  customerRecords: CustomerRecordEntry[];
  masterReport: MasterOperationsReport;
  inquiries: Array<{
    id: string;
    name: string;
    email: string;
    inquiryType: string;
    sizePreference: string;
    message: string;
    createdAt: string;
  }>;
  reviews: Array<{
    id: string;
    authorName: string;
    routineContext: string;
    comment: string;
    status: string;
    createdAt: string;
  }>;
  newsletterCount: number;
  deployment: {
    environment: string;
    nodeVersion: string;
    port: number;
    uptimeSeconds: number;
    databaseEngine: string;
    operationalFiles: {
      customerRecordsJson: string;
      customerRecordsCsv: string;
      masterReportJson: string;
      masterReportTxt: string;
    };
    securityModules: Record<string, boolean | string>;
  };
}

export const api = {
  // Auth & Admin Unlock
  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  demoLogin: (role: Role) =>
    request<{ token: string; user: UserProfile }>('/api/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ role }),
    }),

  adminUnlock: (passcode: string) =>
    request<{ token: string; user: UserProfile }>('/api/auth/admin-unlock', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  getMe: (token: string) => request<{ user: UserProfile }>('/api/auth/me', { token }),

  updateProfile: (
    token: string,
    data: Partial<Pick<UserProfile, 'name' | 'phone' | 'address' | 'city' | 'postalCode' | 'emailAlerts'>>
  ) =>
    request<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PATCH',
      token,
      body: JSON.stringify(data),
    }),

  // Products & Inventory
  getProducts: () => request<{ products: Product[] }>('/api/products'),

  createProduct: (
    token: string,
    data: {
      name: string;
      sku: string;
      category: Product['category'];
      volume: string;
      price: number;
      stock: number;
      subtitle: string;
      description: string;
    }
  ) =>
    request<{ product: Product }>('/api/products', {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    }),

  adjustStock: (token: string, productId: string, action: 'add' | 'deduct', quantity: number) =>
    request<{ product: Product; lowStockAlerts: LowStockAlertItem[]; marginLine: number }>(
      `/api/products/${productId}/stock`,
      {
        method: 'PATCH',
        token,
        body: JSON.stringify({ action, quantity }),
      }
    ),

  // Payment Gateway & Orders
  authorizePayment: (
    token: string | null,
    payload: {
      method: PaymentMethod;
      amount: number;
      email: string;
      cardNumber?: string;
      cardExpiry?: string;
      cardCvc?: string;
      invoiceEntity?: string;
    }
  ) =>
    request<{ success: boolean; payment: PaymentTransaction }>('/api/payments/authorize', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  getOrders: (token: string) => request<{ orders: Order[] }>('/api/orders', { token }),

  createOrder: (
    token: string | null,
    items: Array<{ productId: string; quantity: number }>,
    shipping: ShippingDetails
  ) =>
    request<{
      order: Order;
      payment: PaymentTransaction;
      products: Product[];
      consolidated?: boolean;
      archivedToCustomerFile?: boolean;
    }>('/api/orders', {
      method: 'POST',
      token,
      body: JSON.stringify({ items, shipping }),
    }),

  updateOrderStatus: (token: string, orderId: string, status: OrderStatus) =>
    request<{ order: Order }>(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    }),

  archiveOrderToCustomerFile: (token: string, orderId: string) =>
    request<{
      success: boolean;
      archivedOrderId: string;
      customerRecords: CustomerRecordEntry[];
      orders: Order[];
    }>(`/api/admin/orders/${orderId}/archive`, {
      method: 'POST',
      token,
    }),

  clearOrdersAndPaymentsCache: (token: string) =>
    request<{ success: boolean; orders: Order[]; payments: PaymentTransaction[] }>(
      '/api/admin/cache/clear-orders-payments',
      {
        method: 'POST',
        token,
      }
    ),

  // Admin Settings (Auto-archive option & Low Stock Margin Line)
  updateAdminSettings: (
    token: string,
    payload: Partial<AdminSettings>
  ) =>
    request<{
      settings: AdminSettings;
      archivedCount: number;
      orders: Order[];
      customerRecords: CustomerRecordEntry[];
      lowStockAlerts: LowStockAlertItem[];
    }>('/api/admin/settings', {
      method: 'PATCH',
      token,
      body: JSON.stringify(payload),
    }),

  // Customer Records File & Master Report File downloads
  downloadCustomerArchive: async (token: string, format: 'json' | 'csv'): Promise<Blob> => {
    const res = await fetch(`/api/admin/customer-records/download?format=${format}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Customer records download failed (${res.status})`);
    }
    return res.blob();
  },

  downloadMasterReport: async (token: string, format: 'json' | 'txt'): Promise<Blob> => {
    const res = await fetch(`/api/admin/master-report/download?format=${format}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Master report download failed (${res.status})`);
    }
    return res.blob();
  },

  // Customer Dashboard Export
  downloadCustomerExport: async (token: string, format: 'json' | 'csv'): Promise<Blob> => {
    const res = await fetch(`/api/customer/export?format=${format}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Export failed (${res.status})`);
    }
    return res.blob();
  },

  // Uploads & Evidence
  uploadEvidence: (token: string | null, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ success: boolean; file: UploadedEvidence }>('/api/uploads', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  // Tickets
  getTickets: (token: string) => request<{ tickets: Ticket[] }>('/api/tickets', { token }),

  createTicket: (
    token: string,
    data: {
      subject: string;
      description: string;
      category: Ticket['category'];
      priority: TicketPriority;
      orderId?: string;
      evidenceIds: string[];
    }
  ) =>
    request<{ success: boolean; ticket: Ticket }>('/api/tickets', {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    }),

  replyToTicket: (token: string, ticketId: string, message: string) =>
    request<{ ticket: Ticket }>(`/api/tickets/${ticketId}/reply`, {
      method: 'POST',
      token,
      body: JSON.stringify({ message }),
    }),

  updateTicketStatus: (token: string, ticketId: string, status: TicketStatus) =>
    request<{ ticket: Ticket }>(`/api/tickets/${ticketId}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    }),

  // Notifications
  getNotifications: (token: string) =>
    request<{ notifications: NotificationItem[] }>('/api/notifications', { token }),

  markNotificationsRead: (token: string) =>
    request<{ success: boolean }>('/api/notifications/read', { method: 'POST', token }),

  // Admin & Enterprise
  getAdminStats: (token: string) =>
    request<{
      stats: { users: number; orders: number; tickets: number; revenue: number };
      report: SalesReport;
    }>('/api/admin/stats', { token }),

  getAdminUsers: (token: string) => request<{ users: UserProfile[] }>('/api/admin/users', { token }),

  updateUserRole: (token: string, userId: number, role: Role) =>
    request<{ user: UserProfile }>(`/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ role }),
    }),

  getEnterpriseData: (token: string) =>
    request<EnterprisePayload>('/api/admin/enterprise', { token }),
};
