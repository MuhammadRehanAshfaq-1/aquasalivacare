import { useState, type FormEvent } from 'react';
import { ArrowLeft, Building2, CheckCircle2, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import {
  calculateCartSummary,
  validatePaymentInput,
  type CartItem,
  type Order,
  type PaymentMethod,
  type PaymentTransaction,
  type ShippingDetails,
  type UserProfile,
} from '../lib/commerce';
import { api } from '../lib/api';
import { Button } from './Button';

interface CheckoutViewProps {
  items: CartItem[];
  user: UserProfile | null;
  token: string | null;
  onBackToCatalog: () => void;
  onPlaceOrder: (
    shipping: ShippingDetails
  ) => Promise<{ order: Order; payment: PaymentTransaction; consolidated?: boolean }>;
  onViewOrders: () => void;
}

export function CheckoutView({
  items,
  user,
  token,
  onBackToCatalog,
  onPlaceOrder,
  onViewOrders,
}: CheckoutViewProps) {
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [postalCode, setPostalCode] = useState(user?.postalCode ?? '');

  // Payment Gateway Module State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CARD');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('442');
  const [invoiceEntity, setInvoiceEntity] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [gatewayStage, setGatewayStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    order: Order;
    payment: PaymentTransaction;
    consolidated?: boolean;
  } | null>(null);

  const summary = calculateCartSummary(items);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const paymentCheck = validatePaymentInput({
      method: paymentMethod,
      cardNumber,
      cardExpiry,
      cardCvc,
      invoiceEntity,
    });
    if (!paymentCheck.valid) {
      setError(paymentCheck.error ?? 'Invalid payment credentials.');
      return;
    }

    setSubmitting(true);
    try {
      setGatewayStage('Authorizing via Payment Gateway...');
      const authRes = await api.authorizePayment(token, {
        method: paymentMethod,
        amount: summary.total,
        email,
        cardNumber: paymentMethod === 'CARD' ? cardNumber : undefined,
        cardExpiry: paymentMethod === 'CARD' ? cardExpiry : undefined,
        cardCvc: paymentMethod === 'CARD' ? cardCvc : undefined,
        invoiceEntity: paymentMethod === 'CLINIC_INVOICE' ? invoiceEntity : undefined,
      });

      setGatewayStage('Confirming Order & Deducting Inventory...');
      const result = await onPlaceOrder({
        fullName,
        email,
        phone,
        address,
        city,
        postalCode,
        paymentMethod,
        paymentId: authRes.payment.id,
        cardLast4: authRes.payment.cardLast4,
        invoiceEntity: authRes.payment.invoiceEntity,
      });

      setConfirmation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete payment and order placement.');
    } finally {
      setSubmitting(false);
      setGatewayStage(null);
    }
  };

  if (confirmation) {
    const { order, payment, consolidated } = confirmation;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-slate-900">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center gap-3 text-teal-800 mb-4">
            <CheckCircle2 className="w-7 h-7 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-wider text-teal-800">
                Payment {payment.status} · {payment.id}
              </p>
              <h1 className="font-display text-2xl font-semibold text-slate-900">
                {consolidated
                  ? `Order ${order.id} Confirmed — Consolidated 1 Order`
                  : `Order ${order.id} Confirmed — Preparing Shipment`}
              </h1>
            </div>
          </div>

          {consolidated && (
            <div className="mb-5 p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
              Items ordered together from your IP address have been consolidated into single order{' '}
              <span className="font-mono-tabular font-semibold">{order.id}</span> ({order.items.length}{' '}
              line item{order.items.length === 1 ? '' : 's'}).
            </div>
          )}

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <div>
              <p className="text-slate-500">Customer Receipt Email</p>
              <p className="font-medium text-slate-900 truncate">{order.customerEmail}</p>
            </div>
            <div>
              <p className="text-slate-500">Payment Channel</p>
              <p className="font-medium text-slate-900">
                {payment.method === 'CARD'
                  ? `${payment.cardBrand ?? 'Card'} •••• ${payment.cardLast4 ?? ''}`
                  : payment.method === 'CLINIC_INVOICE'
                    ? `Net-30 (${payment.invoiceEntity})`
                    : 'Cash on Delivery (COD)'}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Gateway Reference</p>
              <p className="font-mono-tabular font-semibold text-slate-900">{payment.gatewayRef}</p>
            </div>
          </div>

          <div className="border-t border-b border-slate-200 py-4 space-y-2 mb-6">
            {order.items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {item.name} × <span className="font-mono-tabular">{item.quantity}</span>
                </span>
                <span className="font-mono-tabular text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-slate-100 flex justify-between text-sm font-semibold text-slate-900">
              <span>Total Settled / Due</span>
              <span className="font-mono-tabular">${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={onViewOrders}>
              Open Customer Portal & Orders
            </Button>
            <Button variant="outline" onClick={onBackToCatalog}>
              Return to Storefront
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-slate-900">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="inline-flex items-center gap-2 text-sm font-medium text-teal-800 hover:text-slate-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to AquaSalivacare Catalog
      </button>

      <h1 className="font-display text-3xl font-semibold text-slate-900 mb-8">
        Order Placement & Payment Gateway
      </h1>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-medium text-slate-900">Your shopping bag is empty.</p>
          <p className="text-sm text-slate-600 mt-1 mb-6">
            Add an AquaSalivacare formulation from the Shop section before checking out.
          </p>
          <Button variant="primary" onClick={onBackToCatalog}>
            Browse Formulations
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
          >
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                1. Recipient & Delivery Coordinates
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Orders deduct live warehouse inventory and log confirmation notices immediately.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Claire Bennett"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="claire@aquasalivacare.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                id="checkout-phone"
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0192"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-xs font-medium text-slate-700 mb-1.5">
                Street Address
              </label>
              <input
                id="checkout-address"
                required
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="742 Evergreen Terrace, Apt 4B"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-slate-700 mb-1.5">
                  City
                </label>
                <input
                  id="checkout-city"
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <div>
                <label htmlFor="checkout-postal" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Postal Code
                </label>
                <input
                  id="checkout-postal"
                  required
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94107"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            {/* 2. Payment Gateway Module */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    2. Payment Placement Gateway
                  </h2>
                  <p className="text-xs text-slate-500">
                    Server-verified payment authorization & transaction ledger settlement.
                  </p>
                </div>
                <ShieldCheck className="w-5 h-5 text-teal-800 shrink-0" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'CARD'
                      ? 'border-teal-800 bg-teal-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'CARD'}
                    onChange={() => setPaymentMethod('CARD')}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <CreditCard className="w-4 h-4 text-teal-800" aria-hidden="true" />
                    Card
                  </span>
                  <span className="block text-xs text-slate-600 mt-1">
                    Instant gateway capture
                  </span>
                </label>

                <label
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'CLINIC_INVOICE'
                      ? 'border-teal-800 bg-teal-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'CLINIC_INVOICE'}
                    onChange={() => setPaymentMethod('CLINIC_INVOICE')}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Building2 className="w-4 h-4 text-teal-800" aria-hidden="true" />
                    Clinic Net-30
                  </span>
                  <span className="block text-xs text-slate-600 mt-1">
                    Practice wholesale PO
                  </span>
                </label>

                <label
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'COD'
                      ? 'border-teal-800 bg-teal-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Truck className="w-4 h-4 text-teal-800" aria-hidden="true" />
                    COD
                  </span>
                  <span className="block text-xs text-slate-600 mt-1">
                    Pay courier on arrival
                  </span>
                </label>
              </div>

              {paymentMethod === 'CARD' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div>
                    <label htmlFor="gw-card-number" className="block text-xs font-medium text-slate-700 mb-1">
                      Card Number (Tokenized via Gateway)
                    </label>
                    <input
                      id="gw-card-number"
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="gw-card-expiry" className="block text-xs font-medium text-slate-700 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="gw-card-expiry"
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/29"
                        className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="gw-card-cvc" className="block text-xs font-medium text-slate-700 mb-1">
                        Security Code (CVC)
                      </label>
                      <input
                        id="gw-card-cvc"
                        type="text"
                        required
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="442"
                        className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'CLINIC_INVOICE' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <label htmlFor="gw-invoice-entity" className="block text-xs font-medium text-slate-700 mb-1">
                    Clinic or Corporate Entity Name
                  </label>
                  <input
                    id="gw-invoice-entity"
                    type="text"
                    required
                    value={invoiceEntity}
                    onChange={(e) => setInvoiceEntity(e.target.value)}
                    placeholder="Pacific Dental Partners PLLC"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
              {submitting
                ? gatewayStage || 'Processing Payment...'
                : `Authorize Payment & Place Order · $${summary.total.toFixed(2)}`}
            </Button>
          </form>

          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 h-fit space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Order Summary</h2>
            <div className="divide-y divide-slate-100">
              {items.map((item) => (
                <div key={item.productId} className="py-3 flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500 font-mono-tabular">
                      Qty {item.quantity} × ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-medium text-slate-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono-tabular">${summary.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Courier Shipping</span>
                <span className="font-mono-tabular">
                  {summary.shippingFee === 0 ? 'Complimentary' : `$${summary.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (8%)</span>
                <span className="font-mono-tabular">${summary.tax.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-semibold text-slate-900">
                <span>Total Due</span>
                <span className="font-mono-tabular">${summary.total.toFixed(2)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
