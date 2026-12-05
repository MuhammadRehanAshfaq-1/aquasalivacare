import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  LifeBuoy,
  LogOut,
  Package,
  Paperclip,
  Plus,
  Send,
  Settings,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import {
  formatSlaRemaining,
  SLA_LABELS,
  type NotificationItem,
  type Order,
  type Role,
  type Ticket,
  type TicketPriority,
  type UploadedEvidence,
  type UserProfile,
} from '../lib/commerce';
import { api } from '../lib/api';
import { Button } from './Button';

export type CustomerTab = 'overview' | 'orders' | 'tickets' | 'notifications' | 'profile';

interface CustomerPortalViewProps {
  activeTab: CustomerTab;
  onChangeTab: (tab: CustomerTab) => void;
  user: UserProfile | null;
  token: string | null;
  orders: Order[];
  tickets: Ticket[];
  notifications: NotificationItem[];
  onOpenAuth: () => void;
  onDemoLogin: (role: Role) => Promise<void>;
  onLogout: () => void;
  onRefreshData: () => Promise<void>;
  onUpdateProfile: (
    data: Partial<Pick<UserProfile, 'name' | 'phone' | 'address' | 'city' | 'postalCode' | 'emailAlerts'>>
  ) => Promise<void>;
  onGoToCatalog: () => void;
}

const ORDER_STATUS_LABELS: Record<Order['status'], string> = {
  PENDING: 'Pending Verification',
  PROCESSING: 'Processing & Packing',
  SHIPPED: 'In Transit',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const TICKET_STATUS_LABELS: Record<Ticket['status'], string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

export function CustomerPortalView({
  activeTab,
  onChangeTab,
  user,
  token,
  orders,
  tickets,
  notifications,
  onOpenAuth,
  onDemoLogin,
  onLogout,
  onRefreshData,
  onUpdateProfile,
  onGoToCatalog,
}: CustomerPortalViewProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    tickets[0]?.id ?? null
  );
  const [showCreateTicket, setShowCreateTicket] = useState(false);

  // Download Customer Dashboard State
  const [downloadingFormat, setDownloadingFormat] = useState<'json' | 'csv' | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Ticket / Complaint form state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState<Ticket['category']>('Order Issue');
  const [ticketPriority, setTicketPriority] = useState<TicketPriority>('MEDIUM');
  const [ticketOrderId, setTicketOrderId] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [uploadedEvidence, setUploadedEvidence] = useState<UploadedEvidence[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);

  // Reply state
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // Profile form state
  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(user?.phone ?? '');
  const [profileAddress, setProfileAddress] = useState(user?.address ?? '');
  const [profileCity, setProfileCity] = useState(user?.city ?? '');
  const [profilePostal, setProfilePostal] = useState(user?.postalCode ?? '');
  const [emailAlerts, setEmailAlerts] = useState(user?.emailAlerts ?? true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  if (!user || !token) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-slate-900">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            AquaSalivacare Customer Service & Self-Service Portal
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto">
            Sign in to view your order & payment history, download your complete customer
            dashboard ledger, file support complaints with evidence attachments, and track SLA
            response targets.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={onOpenAuth}>
              Sign In or Register
            </Button>
            <Button variant="outline" onClick={() => onDemoLogin('customer')}>
              Continue as Demo Customer
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) ?? tickets[0] ?? null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleDownloadDashboard = async (format: 'json' | 'csv') => {
    setDownloadingFormat(format);
    setExportStatus(null);
    try {
      const blob = await api.downloadCustomerExport(token, format);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aquasalivacare-customer-dashboard-${user.id}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
      setExportStatus(`Downloaded complete customer dashboard (${format.toUpperCase()}).`);
    } catch (err) {
      setExportStatus(err instanceof Error ? err.message : 'Unable to download dashboard export.');
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleOpenIssueForOrder = (orderId: string) => {
    setTicketOrderId(orderId);
    setTicketCategory('Order Issue');
    setTicketSubject(`Order ${orderId} delivery or product inquiry`);
    setShowCreateTicket(true);
    onChangeTab('tickets');
  };

  const handleEvidenceFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTicketError(null);
    setUploadingFile(true);
    try {
      const res = await api.uploadEvidence(token, file);
      setUploadedEvidence((prev) => [...prev, res.file]);
    } catch (err) {
      setTicketError(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleCreateTicket = async (e: FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    setSubmittingTicket(true);
    try {
      const res = await api.createTicket(token, {
        subject: ticketSubject,
        description: ticketDescription,
        category: ticketCategory,
        priority: ticketPriority,
        orderId: ticketOrderId || undefined,
        evidenceIds: uploadedEvidence.map((ev) => ev.id),
      });
      await onRefreshData();
      setSelectedTicketId(res.ticket.id);
      setShowCreateTicket(false);
      setTicketSubject('');
      setTicketDescription('');
      setTicketOrderId('');
      setUploadedEvidence([]);
    } catch (err) {
      setTicketError(err instanceof Error ? err.message : 'Unable to create ticket.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      await api.replyToTicket(token, activeTicket.id, replyText);
      setReplyText('');
      await onRefreshData();
    } finally {
      setSendingReply(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await onUpdateProfile({
        name: profileName,
        phone: profilePhone,
        address: profileAddress,
        city: profileCity,
        postalCode: profilePostal,
        emailAlerts,
      });
      setProfileSaved(true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleMarkNotificationsRead = async () => {
    await api.markNotificationsRead(token);
    await onRefreshData();
  };

  const sidebarItems: Array<{ id: CustomerTab; label: string; icon: typeof Package; count?: number }> = [
    { id: 'overview', label: 'Dashboard & Export', icon: UserIcon },
    { id: 'orders', label: 'My Orders & Receipts', icon: Package, count: orders.length },
    { id: 'tickets', label: 'Support Tickets', icon: LifeBuoy, count: tickets.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadCount },
    { id: 'profile', label: 'Profile & Settings', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-slate-900">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="pb-4 mb-3 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
              <p className="text-xs text-teal-800 font-medium mt-1 capitalize">
                AquaSalivacare {user.role} Portal
              </p>
            </div>

            <nav aria-label="Customer portal menu" className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-800 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {item.label}
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`font-mono-tabular text-xs ${
                          active ? 'text-teal-100' : 'text-slate-500'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 mt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-6">
          {exportStatus && (
            <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{exportStatus}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-6">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    Welcome back, {user.name.split(' ')[0]}
                  </h1>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Download your full customer dossier or manage orders, SLA tickets, and alerts.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={downloadingFormat !== null}
                    onClick={() => handleDownloadDashboard('csv')}
                  >
                    <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                    {downloadingFormat === 'csv' ? 'Exporting...' : 'Download CSV'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={downloadingFormat !== null}
                    onClick={() => handleDownloadDashboard('json')}
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    {downloadingFormat === 'json' ? 'Exporting...' : 'Download Dashboard JSON'}
                  </Button>
                  <Button variant="primary" size="sm" onClick={onGoToCatalog}>
                    Order More
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Orders Placed</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Active Support Tickets</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                    {tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Unread Alerts</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                    {unreadCount}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => onChangeTab('orders')}
                    className="text-xs font-medium text-teal-800 hover:underline cursor-pointer"
                  >
                    View All Orders
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">No orders placed yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.slice(0, 4).map((order) => (
                      <div
                        key={order.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-mono-tabular font-medium text-slate-900">
                            {order.id}
                            {order.paymentId ? ` · ${order.paymentId}` : ''}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(order.createdAt).toLocaleDateString()} ·{' '}
                            {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-medium text-slate-700">
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                          <span className="font-mono-tabular font-medium text-slate-900">
                            ${order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    Order History & Payment Receipts
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Inspect payment settlement IDs, track dispatch status, download CSV history, or report an issue.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadDashboard('csv')}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Export CSV
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadDashboard('json')}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Download Dashboard JSON
                  </Button>
                  <Button variant="primary" size="sm" onClick={onGoToCatalog}>
                    Place New Order
                  </Button>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-slate-900">No orders found.</p>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Orders placed through checkout will appear here immediately.
                  </p>
                  <Button variant="outline" onClick={onGoToCatalog}>
                    Browse Formulations
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-slate-200 rounded-lg p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-mono-tabular font-semibold text-slate-900">
                              {order.id}
                            </span>
                            {order.paymentId && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular text-xs text-teal-800 font-medium">
                                  {order.paymentId} ({order.paymentStatus ?? 'SETTLED'})
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="text-xs text-slate-500">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">
                            Deliver to: {order.shipping.address}, {order.shipping.city}{' '}
                            {order.shipping.postalCode} · {order.shipping.paymentMethod}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-semibold ${
                              order.status === 'DELIVERED'
                                ? 'text-emerald-700'
                                : order.status === 'CANCELLED'
                                  ? 'text-red-700'
                                  : 'text-teal-800'
                            }`}
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenIssueForOrder(order.id)}
                          >
                            Report Issue
                          </Button>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3 space-y-1.5">
                        {order.items.map((item) => (
                          <div
                            key={`${order.id}-${item.productId}`}
                            className="flex justify-between text-xs text-slate-700"
                          >
                            <span>
                              {item.name} × <span className="font-mono-tabular">{item.quantity}</span>
                            </span>
                            <span className="font-mono-tabular">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-semibold text-slate-900">
                          <span>Order Total</span>
                          <span className="font-mono-tabular">${order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-6">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    Support Tickets & Customer Care Desk
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Submit complaints, upload bottle or invoice evidence, and track SLA response targets.
                  </p>
                </div>
                <Button
                  variant={showCreateTicket ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => setShowCreateTicket((prev) => !prev)}
                >
                  {showCreateTicket ? (
                    'Cancel New Ticket'
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      New Support Ticket
                    </>
                  )}
                </Button>
              </div>

              {showCreateTicket && (
                <form
                  onSubmit={handleCreateTicket}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >
                  <h2 className="text-base font-semibold text-slate-900">
                    Create Support Ticket / Complaint Form
                  </h2>

                  {ticketError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                    >
                      {ticketError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ticket-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Subject
                      </label>
                      <input
                        id="ticket-subject"
                        type="text"
                        required
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="Damaged aluminum cap seal on arrival"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label htmlFor="ticket-order" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Related Order (Optional)
                      </label>
                      <select
                        id="ticket-order"
                        value={ticketOrderId}
                        onChange={(e) => setTicketOrderId(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                      >
                        <option value="">General Inquiry (No specific order)</option>
                        {orders.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.id} — ${o.total.toFixed(2)} ({o.status})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ticket-category" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Issue Category
                      </label>
                      <select
                        id="ticket-category"
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value as Ticket['category'])}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                      >
                        <option value="Order Issue">Order Issue</option>
                        <option value="Damaged Bottle">Damaged Bottle</option>
                        <option value="Formula Reaction">Formula Reaction</option>
                        <option value="Billing & Refund">Billing & Refund</option>
                        <option value="Subscription">Subscription</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="ticket-priority" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Priority & SLA Target
                      </label>
                      <select
                        id="ticket-priority"
                        value={ticketPriority}
                        onChange={(e) => setTicketPriority(e.target.value as TicketPriority)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                      >
                        <option value="LOW">LOW · {SLA_LABELS.LOW} SLA</option>
                        <option value="MEDIUM">MEDIUM · {SLA_LABELS.MEDIUM} SLA</option>
                        <option value="HIGH">HIGH · {SLA_LABELS.HIGH} SLA</option>
                        <option value="CRITICAL">CRITICAL · {SLA_LABELS.CRITICAL} SLA</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ticket-description" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Description & Batch Code
                    </label>
                    <textarea
                      id="ticket-description"
                      required
                      rows={4}
                      value={ticketDescription}
                      onChange={(e) => setTicketDescription(e.target.value)}
                      placeholder="Describe the issue and include the bottle batch code if applicable..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>

                  {/* Evidence Upload */}
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          Evidence Upload (PNG, JPG, PDF, TXT, CSV up to 10 MB)
                        </p>
                        <p className="text-xs text-slate-500">
                          Files are stored safely in path-confined server storage for support review.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-100 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        {uploadingFile ? 'Uploading...' : 'Attach Evidence File'}
                        <input
                          type="file"
                          onChange={handleEvidenceFileChange}
                          className="sr-only"
                          aria-label="Attach evidence file"
                        />
                      </label>
                    </div>

                    {uploadedEvidence.length > 0 && (
                      <ul className="space-y-1.5 pt-2 border-t border-slate-200">
                        {uploadedEvidence.map((ev) => (
                          <li
                            key={ev.id}
                            className="flex items-center justify-between text-xs text-slate-700 bg-white px-3 py-2 rounded border border-slate-200"
                          >
                            <span className="flex items-center gap-2 truncate">
                              <Paperclip className="w-3.5 h-3.5 text-teal-800 shrink-0" />
                              <span className="truncate">{ev.originalName}</span>
                              <span className="font-mono-tabular text-slate-400">
                                ({Math.max(1, Math.round(ev.size / 1024))} KB)
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setUploadedEvidence((prev) => prev.filter((item) => item.id !== ev.id))
                              }
                              className="text-red-700 hover:underline ml-3 cursor-pointer"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" variant="primary" disabled={submittingTicket || uploadingFile}>
                      {submittingTicket ? 'Submitting Ticket...' : 'Submit Support Ticket'}
                    </Button>
                  </div>
                </form>
              )}

              {/* Ticket List & Details */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Ticket Queue ({tickets.length})
                    </h2>
                  </div>
                  {tickets.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      No tickets submitted yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {tickets.map((t) => {
                        const selected = activeTicket?.id === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTicketId(t.id)}
                            className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                              selected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                              <span className="font-mono-tabular font-medium text-slate-900">
                                {t.id}
                              </span>
                              <span>
                                {t.priority} · SLA {t.slaTargetLabel}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {t.subject}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {TICKET_STATUS_LABELS[t.status]} · {t.category}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
                  {!activeTicket ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      Select a ticket to inspect its SLA timeline, evidence attachments, and care
                      messages.
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="border-b border-slate-200 pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                          <span className="font-mono-tabular font-semibold text-slate-900">
                            {activeTicket.id}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-teal-800">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {activeTicket.priority} ({activeTicket.slaTargetLabel} SLA ·{' '}
                            {formatSlaRemaining(activeTicket.slaDeadline).label})
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {activeTicket.subject}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Status: {TICKET_STATUS_LABELS[activeTicket.status]} · Category:{' '}
                          {activeTicket.category}
                          {activeTicket.orderId ? ` · Order ${activeTicket.orderId}` : ''}
                        </p>
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {activeTicket.description}
                      </p>

                      {activeTicket.evidenceFiles && activeTicket.evidenceFiles.length > 0 && (
                        <div className="pt-3 border-t border-slate-100">
                          <p className="text-xs font-semibold text-slate-900 mb-2">
                            Attached Evidence ({activeTicket.evidenceFiles.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {activeTicket.evidenceFiles.map((file) => (
                              <a
                                key={file.id}
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-teal-900 hover:bg-slate-100"
                              >
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                {file.originalName}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Thread */}
                      <div className="pt-4 border-t border-slate-200 space-y-3">
                        <p className="text-xs font-semibold text-slate-900">
                          Conversation ({activeTicket.replies.length})
                        </p>
                        {activeTicket.replies.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            Awaiting initial specialist response.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {activeTicket.replies.map((rep) => (
                              <div
                                key={rep.id}
                                className={`p-3.5 rounded-lg border text-sm ${
                                  rep.authorRole === 'customer'
                                    ? 'bg-slate-50 border-slate-200'
                                    : 'bg-teal-50/50 border-teal-200'
                                }`}
                              >
                                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                  <span className="font-semibold text-slate-900">
                                    {rep.authorName} ({rep.authorRole})
                                  </span>
                                  <span className="font-mono-tabular">
                                    {new Date(rep.createdAt).toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-slate-800">{rep.message}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <form onSubmit={handleSendReply} className="pt-2 flex gap-2">
                          <label htmlFor="ticket-reply-input" className="sr-only">
                            Reply to ticket
                          </label>
                          <input
                            id="ticket-reply-input"
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a follow-up message..."
                            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                          />
                          <Button type="submit" variant="primary" size="sm" disabled={sendingReply || !replyText.trim()}>
                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                            Send
                          </Button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    Notifications & Email Alerts
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Order fulfillment dispatches, payment confirmations, and SLA care updates.
                  </p>
                </div>
                {unreadCount > 0 && (
                  <Button variant="outline" size="sm" onClick={handleMarkNotificationsRead}>
                    Mark All Read
                  </Button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  You have no notifications at the moment.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`py-4 flex items-start justify-between gap-4 ${
                        n.read ? 'opacity-70' : ''
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {n.title}{' '}
                          {!n.read && (
                            <span className="text-xs font-medium text-teal-800 ml-1">· Unread</span>
                          )}
                        </p>
                        <p className="text-sm text-slate-600 mt-0.5">{n.body}</p>
                      </div>
                      <span className="font-mono-tabular text-xs text-slate-400 shrink-0">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Profile & Delivery Settings
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Default shipping coordinates and order notification preferences.
                </p>
              </div>

              {profileSaved && (
                <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Profile preferences saved.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-address" className="block text-xs font-medium text-slate-700 mb-1">
                  Default Street Address
                </label>
                <input
                  id="prof-address"
                  type="text"
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-city" className="block text-xs font-medium text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    id="prof-city"
                    type="text"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-postal" className="block text-xs font-medium text-slate-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    id="prof-postal"
                    type="text"
                    value={profilePostal}
                    onChange={(e) => setProfilePostal(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-teal-800 focus:ring-teal-700"
                />
                Receive email dispatch notices and support ticket SLA updates
              </label>

              <div className="pt-2">
                <Button type="submit" variant="primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving Changes...' : 'Save Preferences'}
                </Button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
