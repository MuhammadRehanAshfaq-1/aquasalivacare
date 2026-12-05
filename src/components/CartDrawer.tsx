import { Minus, Plus, Trash2, X } from 'lucide-react';
import { calculateCartSummary, FREE_SHIPPING_THRESHOLD, type CartItem } from '../lib/commerce';
import { Button } from './Button';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const summary = calculateCartSummary(items);
  const progressPct = Math.min(100, Math.round((summary.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Shopping Bag</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200">
          <p className="text-xs font-medium text-slate-700 mb-2">
            {summary.amountToFreeShipping === 0 && summary.subtotal > 0
              ? 'Complimentary courier shipping unlocked.'
              : `Add $${summary.amountToFreeShipping.toFixed(2)} more for complimentary shipping ($${FREE_SHIPPING_THRESHOLD}+).`}
          </p>
          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-800 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-sm font-medium text-slate-900">Your shopping bag is empty.</p>
              <p className="text-xs text-slate-500 mt-1 mb-5">
                Select an AquaSalivacare formulation from the Shop catalog to begin your order.
              </p>
              <Button variant="outline" onClick={onClose}>
                Browse Catalog
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="py-4 flex gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">{item.name}</h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      aria-label={`Remove ${item.name} from bag`}
                      className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.volume} · <span className="font-mono-tabular">{item.sku}</span>
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-slate-300 rounded-md">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-mono-tabular text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono-tabular text-sm font-medium text-slate-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono-tabular">${summary.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Shipping</span>
              <span className="font-mono-tabular">
                {summary.shippingFee === 0 ? 'Complimentary' : `$${summary.shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Estimated Tax (8%)</span>
              <span className="font-mono-tabular">${summary.tax.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-semibold text-slate-900">
              <span>Total</span>
              <span className="font-mono-tabular">${summary.total.toFixed(2)}</span>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="w-full mt-2"
              onClick={onProceedToCheckout}
            >
              Proceed to Checkout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
