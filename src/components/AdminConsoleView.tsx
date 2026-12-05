import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  Archive,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Package,
  Plus,
  Server,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import {
  DEFAULT_LOW_STOCK_MARGIN,
  getLowStockAlerts,
  type Order,
  type OrderStatus,
  type Product,
  type Role,
  type SalesReport,
  type Ticket,
  type TicketStatus,
  type UserProfile,
} from '../lib/commerce';
import { api, type EnterprisePayload } from '../lib/api';
import { Button } from './Button';

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'orders'
  | 'products'
  | 'tickets'
  | 'report'
  | 'users'
  | 'enterprise';

interface AdminConsoleViewProps {
  user: UserProfile | null;
  token: string | null;
  products: Product[];
  onAdminUnlocked: (token: string, user: UserProfile) => void;
  onDemoLogin: (role: Role) => Promise<void>;
  onOpenAuth: () => void;
  onLogout: () => void;
  onRefreshStorefront: () => Promise<void>;
}

export function AdminConsoleView({
  user,
  token,
  products,
  onAdminUnlocked,
  onDemoLogin,
  onOpenAuth,
  onLogout,
  onRefreshStorefront,
}: AdminConsoleViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Admin Passcode Gate State (NEVER store literal passcode in frontend source)
  const [adminPasscode, setAdminPasscode] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const [report, setReport] = useState<SalesReport | null>(null);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminTickets, setAdminTickets] = useState<Ticket[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [enterprise, setEnterprise] = useState<EnterprisePayload | null>(null);

  // Margin line & archiving controls
  const [marginInput, setMarginInput] = useState<string>(String(DEFAULT_LOW_STOCK_MARGIN));
  const [savingSettings, setSavingSettings] = useState(false);

  // New SKU form state
  const [showNewSku, setShowNewSku] = useState(false);
  const [newSkuName, setNewSkuName] = useState('');
  const [newSkuCode, setNewSkuCode] = useState('');
  const [newSkuCategory, setNewSkuCategory] = useState<Product['category']>('Daily Rinse');
  const [newSkuVolume, setNewSkuVolume] = useState('500 ml');
  const [newSkuPrice, setNewSkuPrice] = useState('28');
  const [newSkuStock, setNewSkuStock] = useState('25');

  // Ticket reply state
  const [ticketReplyDrafts, setTicketReplyDrafts] = useState<Record<string, string>>({});

  const isAuthorizedStaff = user?.role === 'admin' || user?.role === 'support';

  const loadAdminData = useCallback(async () => {
    if (!token || !isAuthorizedStaff) return;
    setLoading(true);
    setError(null);
    try {
      const [statsRes, ordersRes, ticketsRes, usersRes, entRes] = await Promise.all([
        api.getAdminStats(token),
        api.getOrders(token),
        api.getTickets(token),
        api.getAdminUsers(token),
        api.getEnterpriseData(token),
      ]);
      setReport(statsRes.report);
      setAdminOrders(ordersRes.orders);
      setAdminTickets(ticketsRes.tickets);
      setAdminUsers(usersRes.users);
      setEnterprise(entRes);
      if (entRes.settings?.lowStockMargin) {
        setMarginInput(String(entRes.settings.lowStockMargin));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load operations data.');
    } finally {
      setLoading(false);
    }
  }, [token, isAuthorizedStaff]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handlePasscodeUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    setUnlocking(true);
    try {
      const res = await api.adminUnlock(adminPasscode);
      setAdminPasscode('');
      onAdminUnlocked(res.token, res.user);
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Invalid administration password.');
    } finally {
      setUnlocking(false);
    }
  };

  if (!user || !token || !isAuthorizedStaff) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16 text-slate-900">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-950 text-cyan-300 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-slate-900">
                AquaSalivacare Administration Module
              </h1>
              <p className="text-xs text-slate-500">
                Server-verified password gate for MUHAMMAD REHAN ASHFAQ operations, inventory, payment & report controls.
              </p>
            </div>
          </div>

          {unlockError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {unlockError}
            </div>
          )}

          <form onSubmit={handlePasscodeUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Administration Password
              </label>
              <input
                id="admin-passcode-input"
                type="password"
                required
                autoFocus
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="Enter administration password"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-800"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" disabled={unlocking}>
              {unlocking ? 'Verifying Credentials...' : 'Unlock Admin Administration'}
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => onDemoLogin('support')}
              className="text-teal-800 font-medium hover:underline cursor-pointer"
            >
              Sign In as Support Specialist
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="text-slate-600 hover:text-slate-900 underline cursor-pointer"
            >
              Account Email Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const marginLine = enterprise?.settings?.lowStockMargin ?? DEFAULT_LOW_STOCK_MARGIN;
  const autoArchiveEnabled = Boolean(enterprise?.settings?.autoArchiveCustomers);
  const lowStockAlerts =
    enterprise?.lowStockAlerts ?? getLowStockAlerts(products, marginLine);
  const customerRecords = enterprise?.customerRecords ?? [];
  const masterReport = enterprise?.masterReport;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAdjustStock = async (
    productId: string,
    action: 'add' | 'deduct',
    quantity: number
  ) => {
    setError(null);
    setActionNotice(null);
    try {
      const res = await api.adjustStock(token, productId, action, quantity);
      if (res.lowStockAlerts.length > 0) {
        setActionNotice(
          `Margin Line Alert: ${res.lowStockAlerts[0].name} is at ${res.lowStockAlerts[0].stock} units (margin line: ${res.marginLine}).`
        );
      }
      await Promise.all([onRefreshStorefront(), loadAdminData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock adjustment failed.');
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionNotice(null);
    try {
      await api.createProduct(token, {
        name: newSkuName,
        sku: newSkuCode,
        category: newSkuCategory,
        volume: newSkuVolume,
        price: Number(newSkuPrice),
        stock: Number(newSkuStock),
        subtitle: 'AquaSalivacare All-Rounder Oral Care Formulation',
        description: 'Direct-from-lab daily oral rinse formulation.',
      });
      setShowNewSku(false);
      setNewSkuName('');
      setNewSkuCode('');
      setActionNotice('Registered new SKU and updated master operations report.');
      await Promise.all([onRefreshStorefront(), loadAdminData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create SKU.');
    }
  };

  const handleToggleAutoArchive = async () => {
    setError(null);
    setActionNotice(null);
    setSavingSettings(true);
    try {
      const nextValue = !autoArchiveEnabled;
      const res = await api.updateAdminSettings(token, { autoArchiveCustomers: nextValue });
      setActionNotice(
        nextValue
          ? `Auto-archive enabled: ${res.archivedCount} active order(s) moved to Customer Details file and cleared from the Orders menu.`
          : 'Auto-archive disabled: new orders stay in the active Orders menu until archived manually.'
      );
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update auto-archive option.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveMarginLine = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionNotice(null);
    const parsed = Number(marginInput);
    if (!Number.isFinite(parsed) || parsed < 1) {
      setError('Inventory margin line must be a positive number (at least 1 unit).');
      return;
    }
    setSavingSettings(true);
    try {
      const res = await api.updateAdminSettings(token, { lowStockMargin: Math.floor(parsed) });
      setActionNotice(
        `Inventory margin line set to ${res.settings.lowStockMargin} units (${res.lowStockAlerts.length} active low-stock alert${res.lowStockAlerts.length === 1 ? '' : 's'}).`
      );
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update inventory margin line.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleArchiveSingleOrder = async (orderId: string) => {
    setError(null);
    setActionNotice(null);
    try {
      await api.archiveOrderToCustomerFile(token, orderId);
      setActionNotice(
        `Order ${orderId} archived to Customer Details file (data/customer-records.json & .csv) and removed from Orders menu.`
      );
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not archive order.');
    }
  };

  const handleClearOrdersAndPayments = async () => {
    setError(null);
    setActionNotice(null);
    try {
      await api.clearOrdersAndPaymentsCache(token);
      setActionNotice('Cleared active orders, archived order cache, and payment ledger cache.');
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear orders and payments cache.');
    }
  };

  const handleDownloadCustomerArchive = async (format: 'json' | 'csv') => {
    setError(null);
    try {
      const blob = await api.downloadCustomerArchive(token, format);
      triggerDownload(blob, `aquasalivacare-customer-records.${format}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download customer archive.');
    }
  };

  const handleDownloadMasterReport = async (format: 'json' | 'txt') => {
    setError(null);
    try {
      const blob = await api.downloadMasterReport(token, format);
      triggerDownload(blob, `aquasalivacare-operations-report.${format}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download master report.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    setError(null);
    await api.updateOrderStatus(token, orderId, status);
    await loadAdminData();
  };

  const handleTicketStatusChange = async (ticketId: string, status: TicketStatus) => {
    setError(null);
    await api.updateTicketStatus(token, ticketId, status);
    await loadAdminData();
  };

  const handleAdminTicketReply = async (ticketId: string) => {
    const msg = ticketReplyDrafts[ticketId]?.trim();
    if (!msg) return;
    await api.replyToTicket(token, ticketId, msg);
    setTicketReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
    await loadAdminData();
  };

  const handleRoleChange = async (userId: number, role: Role) => {
    setError(null);
    try {
      await api.updateUserRole(token, userId, role);
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role update failed.');
    }
  };

  const handleDownloadCsv = async () => {
    const res = await fetch('/api/admin/reports/sales.csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    triggerDownload(blob, 'aquasalivacare-sales-report.csv');
  };

  const sidebarNav: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics & CSV', icon: BarChart3 },
    { id: 'orders', label: 'Orders & Customer File', icon: ShoppingCart },
    { id: 'products', label: 'Inventory & Margin Line', icon: Package },
    { id: 'tickets', label: 'Ticket Triage & SLA', icon: LifeBuoy },
    { id: 'report', label: 'Master Report File', icon: FileText },
    { id: 'users', label: 'Users & RBAC', icon: Users },
    { id: 'enterprise', label: 'Enterprise & Deploy', icon: Server },
  ];

  const maxCatRevenue = Math.max(
    1,
    ...(report?.revenueByCategory.map((c) => c.revenue) ?? [1])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-slate-900">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Admin Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="pb-3 mb-2 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-900">AquaSalivacare Administration</p>
              <p className="text-xs text-slate-700 font-semibold mt-0.5">{user.name}</p>
              <p className="text-xs text-teal-800 font-medium capitalize">{user.role} Console</p>
            </div>
            {sidebarNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'products' && lowStockAlerts.length > 0 && (
                    <span
                      className={`font-mono-tabular text-[11px] px-1.5 py-0.5 rounded ${
                        active ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {lowStockAlerts.length}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-3 mt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Lock Admin Console
              </button>
            </div>
          </div>
        </aside>

        {/* Main Admin Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {/* Live Low-Stock Margin Line Alert Banner */}
          {lowStockAlerts.length > 0 && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-amber-950">
                  <p className="font-semibold">
                    Inventory Margin Line Alert: {lowStockAlerts.length} product
                    {lowStockAlerts.length === 1 ? '' : 's'} below {marginLine} units
                  </p>
                  <p className="text-amber-900 mt-0.5">
                    {lowStockAlerts
                      .map((item) => `${item.name} (${item.sku}): ${item.stock} on hand`)
                      .join(' · ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAdjustStock(lowStockAlerts[0].productId, 'add', 10)}
                >
                  Restock +10
                </Button>
                <Button variant="outline" size="sm" onClick={() => setActiveTab('products')}>
                  Manage Margin
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {actionNotice && (
            <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200 text-xs sm:text-sm text-teal-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{actionNotice}</span>
            </div>
          )}

          {(activeTab === 'overview' || activeTab === 'analytics') && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-6">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    {activeTab === 'analytics'
                      ? 'Sales, Payment & SLA Analytics'
                      : 'Operations Administration Overview'}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Administrator: <span className="font-semibold text-slate-800">{user.name}</span> · Live
                    metrics across active/archived orders, payments, inventory margin alerts, and SLA tickets.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={handleDownloadCsv}>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download Sales CSV
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => handleDownloadMasterReport('txt')}>
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    Master Report TXT
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Gross Revenue</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                    ${(report?.revenue ?? 0).toFixed(2)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Total Orders (Incl. Archived)</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                    {report?.ordersCount ?? adminOrders.length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Open Tickets</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                    {report?.openTicketsCount ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Low Stock (&lt;{marginLine})</p>
                  <p
                    className={`font-mono-tabular text-2xl font-semibold mt-1 ${
                      lowStockAlerts.length > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {lowStockAlerts.length}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-sm font-semibold text-slate-900 mb-4">
                    Revenue by Formulation Category
                  </h2>
                  {!report || report.revenueByCategory.length === 0 ? (
                    <p className="text-xs text-slate-500">No active sales data recorded.</p>
                  ) : (
                    <div className="space-y-4">
                      {report.revenueByCategory.map((cat) => (
                        <div key={cat.category}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-medium text-slate-800">{cat.category}</span>
                            <span className="font-mono-tabular text-slate-600">
                              ${cat.revenue.toFixed(2)} ({cat.units} units)
                            </span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-teal-800 rounded-full"
                              style={{
                                width: `${Math.max(6, Math.round((cat.revenue / maxCatRevenue) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-sm font-semibold text-slate-900 mb-4">
                    Fulfillment Status Breakdown
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as OrderStatus[]).map(
                      (status) => (
                        <div key={status} className="py-2.5 flex justify-between text-sm">
                          <span className="text-slate-700">{status}</span>
                          <span className="font-mono-tabular font-semibold text-slate-900">
                            {report?.ordersByStatus[status] ?? 0}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Auto-Archive Customer Details Option & Cache Control */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-xl">
                    <h1 className="font-display text-2xl font-semibold text-slate-900">
                      Orders Menu & Self-Updating Customer Archive
                    </h1>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Enable Auto-Archive to automatically record every order&apos;s customer details into{' '}
                      <span className="font-mono-tabular">data/customer-records.json</span> &amp;{' '}
                      <span className="font-mono-tabular">data/customer-records.csv</span> and remove
                      processed entries from the active Orders menu.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant={autoArchiveEnabled ? 'primary' : 'outline'}
                      size="sm"
                      disabled={savingSettings}
                      onClick={handleToggleAutoArchive}
                    >
                      <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                      {autoArchiveEnabled ? 'Auto-Archive: ON' : 'Auto-Archive: OFF'}
                    </Button>
                    {user.role === 'admin' && (
                      <Button variant="outline" size="sm" onClick={handleClearOrdersAndPayments}>
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Clear Orders & Payments Cache
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Active Orders Menu */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Active Orders Menu ({adminOrders.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      {autoArchiveEnabled
                        ? 'Auto-Archive is ON — new orders route directly into the Customer Details file.'
                        : 'Advance status or archive an order manually to move customer details into the self-updating file.'}
                    </p>
                  </div>
                </div>

                {loading && adminOrders.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6">Loading orders...</p>
                ) : adminOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 border-t border-slate-100">
                    Active Orders menu is currently clear.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-3 pr-4">Order / Payment</th>
                          <th className="py-3 pr-4">Customer</th>
                          <th className="py-3 pr-4">Items</th>
                          <th className="py-3 pr-4 text-right">Total</th>
                          <th className="py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {adminOrders.map((order) => (
                          <tr key={order.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-4">
                              <p className="font-mono-tabular font-medium text-slate-900">{order.id}</p>
                              <p className="font-mono-tabular text-xs text-teal-800">
                                {order.paymentId ?? '—'} · {order.shipping.paymentMethod}
                              </p>
                            </td>
                            <td className="py-3 pr-4">
                              <p className="font-medium text-slate-900">{order.customerName}</p>
                              <p className="text-xs text-slate-500">{order.customerEmail}</p>
                            </td>
                            <td className="py-3 pr-4 text-xs text-slate-600">
                              {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono-tabular font-medium text-slate-900">
                              ${order.total.toFixed(2)}
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <select
                                  aria-label={`Order status for ${order.id}`}
                                  value={order.status}
                                  onChange={(e) =>
                                    handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                                  }
                                  className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                                >
                                  <option value="PENDING">PENDING</option>
                                  <option value="PROCESSING">PROCESSING</option>
                                  <option value="SHIPPED">SHIPPED</option>
                                  <option value="DELIVERED">DELIVERED</option>
                                  <option value="CANCELLED">CANCELLED</option>
                                </select>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleArchiveSingleOrder(order.id)}
                                >
                                  <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                                  Archive & Remove
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Self-Updating Customer Details File */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Self-Updating Customer Details File ({customerRecords.length})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Synced automatically to <span className="font-mono-tabular">data/customer-records.json</span> &amp;{' '}
                      <span className="font-mono-tabular">data/customer-records.csv</span>.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadCustomerArchive('csv')}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                      Download CSV
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadCustomerArchive('json')}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download JSON
                    </Button>
                  </div>
                </div>

                {customerRecords.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 border-t border-slate-100">
                    No customer details archived yet. Turn on Auto-Archive or click &ldquo;Archive &amp; Remove&rdquo; on an order.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-2.5 pr-4">Customer</th>
                          <th className="py-2.5 pr-4">Delivery Coordinates</th>
                          <th className="py-2.5 pr-4">Orders & Last Items</th>
                          <th className="py-2.5 pr-4 text-right">Orders</th>
                          <th className="py-2.5 text-right">Total Spent</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {customerRecords.map((rec) => (
                          <tr key={rec.customerKey} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-4">
                              <p className="font-semibold text-slate-900">{rec.customerName}</p>
                              <p className="text-slate-600">{rec.customerEmail}</p>
                              <p className="text-slate-500">{rec.phone || '—'}</p>
                            </td>
                            <td className="py-2.5 pr-4 text-slate-700">
                              {rec.address}, {rec.city} {rec.postalCode}
                            </td>
                            <td className="py-2.5 pr-4">
                              <p className="font-mono-tabular text-teal-800 font-medium">
                                {rec.orderIds.join(', ')}
                              </p>
                              <p className="text-slate-600 mt-0.5">{rec.lastItemsSummary}</p>
                            </td>
                            <td className="py-2.5 pr-4 text-right font-mono-tabular text-slate-900">
                              {rec.totalOrdersCount}
                            </td>
                            <td className="py-2.5 text-right font-mono-tabular font-semibold text-slate-900">
                              ${rec.totalSpent.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payment Gateway Transactions Ledger */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="w-4 h-4 text-teal-800" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Payment Gateway Settlement Ledger ({(enterprise?.payments ?? []).length})
                  </h2>
                </div>
                {(enterprise?.payments ?? []).length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 border-t border-slate-100">
                    No cached payment transactions recorded.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-2.5 pr-4">Payment ID</th>
                          <th className="py-2.5 pr-4">Gateway Ref</th>
                          <th className="py-2.5 pr-4">Method</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {(enterprise?.payments ?? []).map((pay) => (
                          <tr key={pay.id} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-4 font-mono-tabular font-semibold text-slate-900">
                              {pay.id} {pay.orderId ? `(${pay.orderId})` : ''}
                            </td>
                            <td className="py-2.5 pr-4 font-mono-tabular text-slate-600">
                              {pay.gatewayRef}
                            </td>
                            <td className="py-2.5 pr-4 text-slate-700">
                              {pay.method}
                              {pay.cardLast4 ? ` •••• ${pay.cardLast4}` : ''}
                              {pay.invoiceEntity ? ` (${pay.invoiceEntity})` : ''}
                            </td>
                            <td className="py-2.5 pr-4 font-medium text-teal-800">{pay.status}</td>
                            <td className="py-2.5 text-right font-mono-tabular font-semibold text-slate-900">
                              ${pay.amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Configurable Margin Line Alert Threshold */}
              <form
                onSubmit={handleSaveMarginLine}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-end justify-between gap-4"
              >
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Inventory Margin Line Alert Threshold
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Triggers automated alerts, email logs, and admin banners whenever stock drops below
                    this margin line (currently {marginLine} units).
                  </p>
                </div>
                <div className="flex items-end gap-2">
                  <div>
                    <label htmlFor="margin-line-input" className="block text-xs font-medium text-slate-700 mb-1">
                      Margin Line (Units)
                    </label>
                    <input
                      id="margin-line-input"
                      type="number"
                      min="1"
                      max="10000"
                      required
                      value={marginInput}
                      onChange={(e) => setMarginInput(e.target.value)}
                      className="w-28 px-3 py-1.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="sm" disabled={savingSettings}>
                    Update Margin Line
                  </Button>
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-semibold text-slate-900">
                      Product &amp; Inventory Management
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Adjust AquaSalivacare warehouse stock or register additional SKUs.
                    </p>
                  </div>
                  {user.role === 'admin' && (
                    <Button
                      variant={showNewSku ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => setShowNewSku((prev) => !prev)}
                    >
                      {showNewSku ? (
                        'Close Form'
                      ) : (
                        <>
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          Add New SKU
                        </>
                      )}
                    </Button>
                  )}
                </div>

                {showNewSku && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="p-5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    <div>
                      <label htmlFor="sku-name" className="block text-xs font-medium text-slate-700 mb-1">
                        Product Name
                      </label>
                      <input
                        id="sku-name"
                        type="text"
                        required
                        value={newSkuName}
                        onChange={(e) => setNewSkuName(e.target.value)}
                        placeholder="AquaSalivacare Night Repair Rinse"
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="sku-code" className="block text-xs font-medium text-slate-700 mb-1">
                        SKU Code
                      </label>
                      <input
                        id="sku-code"
                        type="text"
                        required
                        value={newSkuCode}
                        onChange={(e) => setNewSkuCode(e.target.value)}
                        placeholder="AQS-NGHT-250"
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="sku-cat" className="block text-xs font-medium text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        id="sku-cat"
                        value={newSkuCategory}
                        onChange={(e) => setNewSkuCategory(e.target.value as Product['category'])}
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="Daily Rinse">Daily Rinse</option>
                        <option value="Whitening">Whitening</option>
                        <option value="Sensitive Care">Sensitive Care</option>
                        <option value="Travel & Refill">Travel &amp; Refill</option>
                        <option value="Sets & Bundles">Sets &amp; Bundles</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sku-vol" className="block text-xs font-medium text-slate-700 mb-1">
                        Volume
                      </label>
                      <input
                        id="sku-vol"
                        type="text"
                        required
                        value={newSkuVolume}
                        onChange={(e) => setNewSkuVolume(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="sku-price" className="block text-xs font-medium text-slate-700 mb-1">
                        Price ($)
                      </label>
                      <input
                        id="sku-price"
                        type="number"
                        min="1"
                        step="0.01"
                        required
                        value={newSkuPrice}
                        onChange={(e) => setNewSkuPrice(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="sku-stock" className="block text-xs font-medium text-slate-700 mb-1">
                        Initial Stock
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="sku-stock"
                          type="number"
                          min="0"
                          required
                          value={newSkuStock}
                          onChange={(e) => setNewSkuStock(e.target.value)}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                        />
                        <Button type="submit" variant="primary" size="sm">
                          Save
                        </Button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-3 pr-4">SKU</th>
                        <th className="py-3 pr-4">Formulation</th>
                        <th className="py-3 pr-4 text-right">Price</th>
                        <th className="py-3 pr-4 text-right">On Hand</th>
                        <th className="py-3 pr-4">Margin Status</th>
                        <th className="py-3 text-right">Stock Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {products.map((product) => {
                        const belowMargin = product.stock < marginLine;
                        return (
                          <tr
                            key={product.id}
                            className={belowMargin ? 'bg-amber-50/70' : 'hover:bg-slate-50'}
                          >
                            <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-600">
                              {product.sku}
                            </td>
                            <td className="py-3 pr-4">
                              <p className="font-medium text-slate-900">{product.name}</p>
                              <p className="text-xs text-slate-500">{product.category}</p>
                            </td>
                            <td className="py-3 pr-4 text-right font-mono-tabular text-slate-900">
                              ${product.price.toFixed(2)}
                            </td>
                            <td
                              className={`py-3 pr-4 text-right font-mono-tabular font-semibold ${
                                belowMargin ? 'text-amber-700' : 'text-slate-900'
                              }`}
                            >
                              {product.stock}
                            </td>
                            <td className="py-3 pr-4 text-xs">
                              {belowMargin ? (
                                <span className="font-semibold text-amber-800">
                                  ALERT: Below {marginLine}
                                </span>
                              ) : (
                                <span className="text-emerald-700 font-medium">
                                  Healthy (&ge;{marginLine})
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={product.stock < 1}
                                  onClick={() => handleAdjustStock(product.id, 'deduct', 1)}
                                  aria-label={`Deduct 1 unit of ${product.name}`}
                                >
                                  -1
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={product.stock < 5}
                                  onClick={() => handleAdjustStock(product.id, 'deduct', 5)}
                                  aria-label={`Deduct 5 units of ${product.name}`}
                                >
                                  -5
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleAdjustStock(product.id, 'add', 10)}
                                  aria-label={`Add 10 units to ${product.name}`}
                                >
                                  +10
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Support Ticket Triage &amp; SLA Compliance
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Respond to customer complaints, inspect uploaded evidence, and meet SLA targets.
                </p>
              </div>

              {adminTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {ticket.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ticket.customerName} ({ticket.customerEmail})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-teal-800">
                          {ticket.priority} ({ticket.slaTargetLabel} SLA)
                        </span>
                      </div>
                      <h2 className="text-base font-semibold text-slate-900">{ticket.subject}</h2>
                    </div>

                    <select
                      aria-label={`Status for ticket ${ticket.id}`}
                      value={ticket.status}
                      onChange={(e) =>
                        handleTicketStatusChange(ticket.id, e.target.value as TicketStatus)
                      }
                      className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>

                  <p className="text-sm text-slate-700">{ticket.description}</p>

                  {ticket.evidenceFiles && ticket.evidenceFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {ticket.evidenceFiles.map((file) => (
                        <a
                          key={file.id}
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium text-teal-800 underline"
                        >
                          Evidence: {file.originalName}
                        </a>
                      ))}
                    </div>
                  )}

                  {ticket.replies.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      {ticket.replies.map((rep) => (
                        <div key={rep.id} className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded">
                          <span className="font-semibold text-slate-900">{rep.authorName}: </span>
                          {rep.message}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      aria-label={`Reply to ${ticket.id}`}
                      value={ticketReplyDrafts[ticket.id] ?? ''}
                      onChange={(e) =>
                        setTicketReplyDrafts((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                      }
                      placeholder="Write specialist response..."
                      className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleAdminTicketReply(ticket.id)}
                    >
                      Reply
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'report' && masterReport && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-semibold text-slate-900">
                      Master Operations Report File
                    </h1>
                    <p className="text-xs text-slate-600 mt-1">
                      Continuously updated on every event into{' '}
                      <span className="font-mono-tabular">data/operations-report.json</span> &amp;{' '}
                      <span className="font-mono-tabular">data/operations-report.txt</span> · Generated{' '}
                      <span className="font-mono-tabular">
                        {new Date(masterReport.generatedAt).toLocaleString()}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleDownloadMasterReport('txt')}>
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      Download TXT Report
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => handleDownloadMasterReport('json')}>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download JSON Report
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Complaints / Tickets</p>
                    <p className="font-mono-tabular text-xl font-semibold text-slate-900 mt-1">
                      {masterReport.summary.complaintsCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Orders (Active / Archived)</p>
                    <p className="font-mono-tabular text-xl font-semibold text-slate-900 mt-1">
                      {masterReport.summary.activeOrdersCount} / {masterReport.summary.archivedOrdersCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Payments Recorded</p>
                    <p className="font-mono-tabular text-xl font-semibold text-slate-900 mt-1">
                      {masterReport.summary.paymentsCount} (${masterReport.summary.totalPaymentsAmount.toFixed(2)})
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Inventory Alerts (&lt;{masterReport.settings.lowStockMargin})</p>
                    <p className="font-mono-tabular text-xl font-semibold text-amber-700 mt-1">
                      {masterReport.summary.lowStockAlertsCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* 1. Complaints Log in Master Report */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-slate-900 mb-3">
                  1. All Complaints &amp; Support Tickets ({masterReport.complaints.length})
                </h2>
                {masterReport.complaints.length === 0 ? (
                  <p className="text-xs text-slate-500">No complaints or tickets recorded.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {masterReport.complaints.map((t) => (
                      <div key={t.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-mono-tabular font-semibold text-slate-900">{t.id}</span> ·{' '}
                          <span className="font-medium text-slate-900">{t.subject}</span>
                          <p className="text-slate-600 mt-0.5">
                            {t.customerName} ({t.customerEmail}) · {t.category}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-teal-800">
                          {t.status} · {t.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Orders & Payments in Master Report */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-base font-semibold text-slate-900 mb-3">
                    2. Orders Ledger ({masterReport.orders.active.length + masterReport.orders.archived.length})
                  </h2>
                  {masterReport.orders.active.length + masterReport.orders.archived.length === 0 ? (
                    <p className="text-xs text-slate-500">No active or archived orders recorded.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {[...masterReport.orders.active, ...masterReport.orders.archived].map((o) => (
                        <div key={o.id} className="py-2.5 flex justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular font-semibold text-slate-900">
                              {o.id} · {o.customerName}
                            </p>
                            <p className="text-slate-500">{o.customerEmail}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono-tabular font-semibold text-slate-900">
                              ${o.total.toFixed(2)}
                            </p>
                            <p className="text-teal-800">{o.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-base font-semibold text-slate-900 mb-3">
                    3. Payments Ledger ({masterReport.payments.length})
                  </h2>
                  {masterReport.payments.length === 0 ? (
                    <p className="text-xs text-slate-500">No payments recorded.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {masterReport.payments.map((p) => (
                        <div key={p.id} className="py-2.5 flex justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular font-semibold text-slate-900">
                              {p.id} {p.orderId ? `(${p.orderId})` : ''}
                            </p>
                            <p className="text-slate-500">
                              {p.method} · {p.customerEmail}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono-tabular font-semibold text-slate-900">
                              ${p.amount.toFixed(2)}
                            </p>
                            <p className="text-teal-800">{p.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 4. Inventory Snapshot in Master Report */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-slate-900 mb-3">
                  4. Live Inventory &amp; Margin Status ({masterReport.inventory.length})
                </h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {masterReport.inventory.map((inv) => {
                    const below = inv.belowMargin;
                    return (
                      <div key={inv.id} className="py-2.5 flex justify-between items-center gap-2">
                        <div>
                          <span className="font-mono-tabular font-semibold text-slate-900">
                            {inv.sku}
                          </span>{' '}
                          · {inv.name} ({inv.volume})
                        </div>
                        <span
                          className={`font-mono-tabular font-semibold ${
                            below ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {inv.stock} units {below ? `(BELOW MARGIN ${masterReport.settings.lowStockMargin})` : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="mb-5">
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  User &amp; RBAC Directory
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Manage portal permissions across customer, support, and admin roles.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">City</th>
                      <th className="py-3 text-right">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {adminUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 font-medium text-slate-900">{u.name}</td>
                        <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                        <td className="py-3 pr-4 text-slate-500">{u.city || '—'}</td>
                        <td className="py-3 text-right">
                          <select
                            aria-label={`Role for ${u.email}`}
                            value={u.role}
                            disabled={user.role !== 'admin'}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                            className="px-2.5 py-1 text-xs font-medium border border-slate-300 rounded-lg bg-white disabled:opacity-60"
                          >
                            <option value="customer">customer</option>
                            <option value="support">support</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'enterprise' && enterprise && (
            <div className="space-y-6">
              {/* Deployment & Database Status */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Database className="w-5 h-5 text-teal-800" aria-hidden="true" />
                    <div>
                      <h1 className="font-display text-2xl font-semibold text-slate-900">
                        Enterprise Modules, Database &amp; Operational Files
                      </h1>
                      <p className="text-xs text-slate-500">
                        {enterprise.deployment.databaseEngine}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-emerald-800">
                    Node {enterprise.deployment.nodeVersion} · Uptime {enterprise.deployment.uptimeSeconds}s
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-teal-800" aria-hidden="true" />
                      Security Controls
                    </p>
                    <p className="text-slate-600">RBAC Guard + bcrypt hashing active</p>
                    <p className="text-slate-600">Upload Path Confinement active</p>
                    <p className="text-slate-600">
                      Rate Limit: {String(enterprise.deployment.securityModules.rateLimiterWindow)}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-teal-800" aria-hidden="true" />
                      Email &amp; Newsletter
                    </p>
                    <p className="text-slate-600">
                      Dispatched Logs: {enterprise.emailLogs.length}
                    </p>
                    <p className="text-slate-600">
                      Newsletter Subscribers: {enterprise.newsletterCount}
                    </p>
                    <p className="text-slate-600">
                      Retail Inquiries: {enterprise.inquiries.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-teal-800" aria-hidden="true" />
                      Self-Updating Files
                    </p>
                    <p className="text-slate-600 font-mono-tabular">
                      {enterprise.deployment.operationalFiles.customerRecordsCsv}
                    </p>
                    <p className="text-slate-600 font-mono-tabular">
                      {enterprise.deployment.operationalFiles.masterReportTxt}
                    </p>
                    <p className="text-slate-600">
                      Uploaded Evidence Files: {enterprise.uploads.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Email Notification Dispatch Log */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-slate-900 mb-3">
                  Email Notification Dispatch Log ({enterprise.emailLogs.length})
                </h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {enterprise.emailLogs.slice(0, 12).map((log) => (
                    <div key={log.id} className="py-3 flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{log.subject}</p>
                        <p className="text-slate-600 mt-0.5">
                          To: {log.to} · {log.summary}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-teal-800 shrink-0">
                        {log.status} · {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security & Audit Log + Inquiries */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-base font-semibold text-slate-900 mb-3">
                    Security &amp; Audit Trail ({enterprise.auditLogs.length})
                  </h2>
                  <div className="divide-y divide-slate-100 text-xs">
                    {enterprise.auditLogs.slice(0, 10).map((entry) => (
                      <div key={entry.id} className="py-2.5 space-y-0.5">
                        <div className="flex justify-between">
                          <span className="font-mono-tabular font-semibold text-slate-900">
                            {entry.action}
                          </span>
                          <span className="text-slate-500">
                            {entry.actorRole} · {entry.target}
                          </span>
                        </div>
                        <p className="text-slate-600">{entry.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-base font-semibold text-slate-900 mb-3">
                    Retail &amp; Clinic Inquiries ({enterprise.inquiries.length})
                  </h2>
                  {enterprise.inquiries.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4">
                      No retail or wholesale inquiries submitted yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {enterprise.inquiries.slice(0, 10).map((inq) => (
                        <div key={inq.id} className="py-2.5 space-y-0.5">
                          <div className="flex justify-between font-semibold text-slate-900">
                            <span>
                              {inq.id} · {inq.name}
                            </span>
                            <span className="text-teal-800">{inq.inquiryType}</span>
                          </div>
                          <p className="text-slate-500">
                            {inq.email} · {inq.sizePreference}
                          </p>
                          <p className="text-slate-700">{inq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
