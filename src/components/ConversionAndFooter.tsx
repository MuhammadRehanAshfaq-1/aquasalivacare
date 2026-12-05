import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  MessageSquare,
  Plus,
  Send,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { Product } from '../lib/commerce';
import { FAQ_ITEMS, type FaqItem, type ProductConfig } from '../lib/oralCare';

interface ReviewRecord {
  id: string;
  authorName: string;
  routineContext: string;
  comment: string;
  status: string;
  createdAt: string;
}

interface ConversionAndFooterProps {
  product: ProductConfig;
  catalogProducts: Product[];
  cartCount: number;
  onAddToCart: (sku: Product) => void;
  onOpenCart: () => void;
  onOpenPortal: () => void;
  onOpenAdmin: () => void;
  onScrollTo: (id: string) => void;
}

export function ConversionAndFooter({
  product,
  catalogProducts,
  cartCount,
  onAddToCart,
  onOpenCart,
  onOpenPortal,
  onOpenAdmin,
  onScrollTo,
}: ConversionAndFooterProps) {
  // FAQ State
  const [faqFilter, setFaqFilter] = useState<'All' | FaqItem['category']>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  // Storefront Catalog Category Filter
  const [catalogCategory, setCatalogCategory] = useState<'All' | Product['category']>('All');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Where to Buy Inquiry Form
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqType, setInqType] = useState('Retail Availability');
  const [inqSize, setInqSize] = useState('500 ml Standard');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqError, setInqError] = useState<string | null>(null);
  const [inqSuccessId, setInqSuccessId] = useState<string | null>(null);

  // Reviews (Honest Empty-State + Prototype Submission)
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revContext, setRevContext] = useState('Morning & Evening Routine');
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState<string | null>(null);
  const [revSubmitting, setRevSubmitting] = useState(false);

  // Newsletter
  const [newsEmail, setNewsEmail] = useState('');
  const [newsSubmitting, setNewsSubmitting] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsSuccess, setNewsSuccess] = useState<string | null>(null);

  // Legal Modal
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | 'disclaimer' | null>(null);

  useEffect(() => {
    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : { reviews: [] }))
      .then((data: { reviews?: ReviewRecord[] }) => {
        if (Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {
        // leave empty on error
      });
  }, []);

  const filteredFaqs = FAQ_ITEMS.filter(
    (item) => faqFilter === 'All' || item.category === faqFilter
  );

  const visibleProducts = catalogProducts.filter(
    (item) => catalogCategory === 'All' || item.category === catalogCategory
  );

  const handleAdd = (sku: Product) => {
    onAddToCart(sku);
    setJustAddedId(sku.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === sku.id ? null : curr));
    }, 1200);
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInqError(null);
    setInqSuccessId(null);
    setInqSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inqName,
          email: inqEmail,
          inquiryType: inqType,
          sizePreference: inqSize,
          message: inqMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit inquiry.');
      }
      setInqSuccessId(data.inquiry?.id ?? 'SUBMITTED');
      setInqName('');
      setInqEmail('');
      setInqMessage('');
    } catch (err) {
      setInqError(err instanceof Error ? err.message : 'Unable to submit inquiry.');
    } finally {
      setInqSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRevError(null);
    setRevSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: revName,
          routineContext: revContext,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit feedback.');
      }
      setReviews((prev) => [data.review, ...prev]);
      setRevName('');
      setRevComment('');
      setShowReviewForm(false);
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Unable to submit feedback.');
    } finally {
      setRevSubmitting(false);
    }
  };

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNewsError(null);
    setNewsSuccess(null);
    setNewsSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Subscription failed.');
      }
      setNewsSuccess(data.message);
      setNewsEmail('');
    } catch (err) {
      setNewsError(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setNewsSubmitting(false);
    }
  };

  return (
    <>
      {/* Section 18: Interactive FAQ */}
      <section
        id="faq"
        className="scroll-mt-20 bg-white text-slate-900 border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              12. Frequently Asked Questions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
              Clear Answers on Routine, Safety & Transparency.
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit mb-6">
            {(['All', 'General', 'Usage & Safety', 'Ingredients', 'Purchasing'] as const).map(
              (cat) => {
                const active = faqFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFaqFilter(cat)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              }
            )}
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {filteredFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-sm sm:text-base font-medium text-slate-900 group-hover:text-teal-800 transition-colors">
                      {item.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-teal-800 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-4 pr-8 text-sm text-slate-600 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 19: Direct Order Placement Catalog & Verified Channels */}
      <section
        id="where-to-buy"
        className="scroll-mt-20 bg-[#F8FAFC] text-slate-900 border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Direct Order Placement SKU Grid */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                  13. Direct Order Placement & Storefront
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
                  Order {product.brandName} Formulations Direct.
                </h2>
                <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                  Real-time inventory synchronized with our fulfillment ledger. Add formulations to
                  your bag to proceed through our encrypted Payment Gateway, track orders in the
                  Customer Portal, or export receipts anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Open Bag ({cartCount}) & Checkout
              </button>
            </div>

            {catalogProducts.length > 1 && (
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 border border-slate-200 rounded-lg w-fit mb-6">
                {(
                  ['All', 'Daily Rinse', 'Travel & Refill', 'Sensitive Care', 'Whitening', 'Sets & Bundles'] as const
                ).map((cat) => {
                  const active = catalogCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatalogCategory(cat)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'bg-teal-800 text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className={
                visibleProducts.length === 1
                  ? 'grid grid-cols-1 max-w-md'
                  : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              }
            >
              {visibleProducts.map((sku) => {
                const outOfStock = sku.stock <= 0;
                const lowStock = sku.stock > 0 && sku.stock < 10;
                const justAdded = justAddedId === sku.id;
                return (
                  <article
                    key={sku.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                        <img
                          src={sku.image}
                          alt={sku.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono-tabular font-semibold text-teal-800">{sku.sku}</span>
                          <span
                            className={`font-mono-tabular font-medium ${
                              outOfStock
                                ? 'text-red-700'
                                : lowStock
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                            }`}
                          >
                            {outOfStock
                              ? 'Out of stock'
                              : lowStock
                                ? `Low stock · ${sku.stock} left`
                                : `${sku.stock} in stock`}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-slate-900">
                          {sku.name}
                        </h3>
                        <p className="text-xs text-slate-500">{sku.subtitle}</p>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {sku.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono-tabular text-lg font-semibold text-slate-900">
                          ${sku.price.toFixed(2)}
                        </p>
                        <p className="text-xs text-slate-500">{sku.volume}</p>
                      </div>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleAdd(sku)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {justAdded ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Add to Bag
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-6 border-t border-slate-200">
            {/* Flagship Spec & Retailer Channels */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                  Retail & Wholesale Desk
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
                  Retailers, Pharmacies & Clinic Accounts.
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  Prefer authorized retail pickup or dental practice wholesale pricing? Configure
                  channel preferences or submit a verified partner inquiry.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-6 items-center">
                <img
                  src="/src/assets/images/aquasaliva_bottle_front_1796450134711.jpg"
                  alt="AquaSalivacare flagship bottle"
                  referrerPolicy="no-referrer"
                  className="w-28 h-36 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div className="space-y-2 text-xs">
                  <p className="text-base font-semibold text-slate-900">{product.productName}</p>
                  <p className="text-slate-600">{product.subtitle}</p>
                  <p className="text-teal-800 font-semibold">$28.00 · 500 ml Flagship Bottle</p>
                  <p className="text-slate-500">Sizes: {product.availableSizes}</p>
                  <p className="text-slate-500">Complimentary courier shipping on orders $45+.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setInqType('Retail Availability');
                    document.getElementById('inquiry-name')?.focus();
                  }}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-teal-700 text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center justify-between text-sm font-semibold text-slate-900">
                    Authorized Pharmacies
                    <ExternalLink className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  </span>
                  <span className="block text-xs text-slate-600 mt-1">
                    Request local stockist availability
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInqType('Clinic / Wholesale Partner');
                    document.getElementById('inquiry-name')?.focus();
                  }}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-teal-700 text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center justify-between text-sm font-semibold text-slate-900">
                    Clinic Wholesale Desk
                    <MessageSquare className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  </span>
                  <span className="block text-xs text-slate-600 mt-1">
                    Net-30 dental practice distribution
                  </span>
                </button>
              </div>
            </div>

            {/* Functional Inquiry Form */}
            <form
              onSubmit={handleInquirySubmit}
              className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs"
            >
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Request Product Availability or Wholesale Info
              </h3>
              <p className="text-xs text-slate-600">
                Inquiries are validated and logged directly to the admin enterprise desk.
              </p>

              {inqError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {inqError}
                </div>
              )}

              {inqSuccessId && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Inquiry <span className="font-mono-tabular font-semibold">{inqSuccessId}</span>{' '}
                    received. Confirmation logged for our distribution desk.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inquiry-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="inquiry-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inquiry-type" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Inquiry Type
                  </label>
                  <select
                    id="inquiry-type"
                    value={inqType}
                    onChange={(e) => setInqType(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="Retail Availability">Retail Availability</option>
                    <option value="Clinic / Wholesale Partner">Clinic / Wholesale Partner</option>
                    <option value="Formulation Documentation">Formulation Documentation</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inquiry-size" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Preferred Format
                  </label>
                  <select
                    id="inquiry-size"
                    value={inqSize}
                    onChange={(e) => setInqSize(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="250 ml Travel">250 ml Travel</option>
                    <option value="500 ml Standard">500 ml Standard</option>
                    <option value="1 L Family / Clinic">1 L Family / Clinic</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="inquiry-message" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Message or City / Region
                </label>
                <textarea
                  id="inquiry-message"
                  required
                  rows={3}
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                  placeholder="Share your city or retail question..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <button
                type="submit"
                disabled={inqSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {inqSubmitting ? 'Sending Inquiry...' : 'Submit Availability Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Section 20: Honest Customer Reviews Empty-State + Prototype Submission */}
      <section className="bg-white text-slate-900 border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                14. Verified Customer Experience
              </p>
              <h2 className="font-display text-3xl font-semibold text-slate-900 mt-2">
                Customer Feedback — Zero Fabricated Reviews.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowReviewForm((prev) => !prev)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:border-teal-700 cursor-pointer"
            >
              {showReviewForm ? 'Cancel Submission' : 'Submit Prototype Feedback'}
            </button>
          </div>

          {showReviewForm && (
            <form
              onSubmit={handleReviewSubmit}
              className="mb-8 p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-4"
            >
              <p className="text-xs text-teal-800 font-medium">
                Submissions are clearly marked as unverified prototype entries until genuine post-purchase
                verification is enabled.
              </p>
              {revError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {revError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rev-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="rev-context" className="block text-xs font-medium text-slate-700 mb-1">
                    Routine Context
                  </label>
                  <input
                    id="rev-context"
                    type="text"
                    value={revContext}
                    onChange={(e) => setRevContext(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="rev-comment" className="block text-xs font-medium text-slate-700 mb-1">
                  Experience Note
                </label>
                <textarea
                  id="rev-comment"
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share honest routine feedback..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={revSubmitting}
                className="px-4 py-2 rounded-lg bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 cursor-pointer"
              >
                {revSubmitting ? 'Saving...' : 'Submit Feedback'}
              </button>
            </form>
          )}

          {reviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center">
              <p className="text-base font-semibold text-slate-900">
                No verified customer reviews published yet.
              </p>
              <p className="text-sm text-slate-600 mt-1.5 max-w-lg mx-auto">
                We do not display fabricated ratings or invented testimonials. Verified buyer reviews
                will appear here once commercial batches launch.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">{rev.authorName}</span>
                    <span>{rev.status}</span>
                  </div>
                  <p className="text-xs font-medium text-teal-800">{rev.routineContext}</p>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 21: Newsletter */}
      <section className="bg-[#F8FAFC] text-slate-900 border-b border-slate-200 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <Mail className="w-7 h-7 text-teal-700 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            STAY INFORMED. STAY FRESH.
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Receive verified launch announcements, ingredient transparency updates, and evidence-based
            oral hygiene guides.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto pt-2"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address for newsletter
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsEmail}
              onChange={(e) => setNewsEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            <button
              type="submit"
              disabled={newsSubmitting}
              className="px-6 py-3 rounded-lg bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {newsSubmitting ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {newsError && <p className="text-xs text-red-700">{newsError}</p>}
          {newsSuccess && <p className="text-xs text-emerald-700">{newsSuccess}</p>}
        </div>
      </section>

      {/* Section 22: Footer */}
      <footer className="bg-[#F1F5F9] text-slate-600 py-14 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200">
            <div className="md:col-span-4 space-y-3">
              <p className="font-display text-xl font-semibold text-slate-900 tracking-wider">
                {product.brandName}
              </p>
              <p className="text-xs leading-relaxed max-w-xs">
                {product.brandPhilosophy}
              </p>
            </div>

            <div className="md:col-span-4 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => onScrollTo('product')}
                className="text-left hover:text-slate-900 cursor-pointer py-1"
              >
                Product
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('benefits')}
                className="text-left hover:text-slate-900 cursor-pointer py-1"
              >
                Benefits
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('science')}
                className="text-left hover:text-slate-900 cursor-pointer py-1"
              >
                Ingredients
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('how-to-use')}
                className="text-left hover:text-slate-900 cursor-pointer py-1"
              >
                How to Use
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('where-to-buy')}
                className="text-left hover:text-slate-900 cursor-pointer py-1"
              >
                Order Direct
              </button>
              <button
                type="button"
                onClick={onOpenPortal}
                className="text-left hover:text-slate-900 cursor-pointer py-1 text-teal-800 font-medium"
              >
                Customer Portal & Support
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-left hover:text-slate-900 cursor-pointer py-1 text-amber-800 font-medium"
              >
                Admin Administration
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('faq')}
                className="text-left hover:text-slate-900 cursor-pointer py-1"
              >
                FAQ
              </button>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs">
              <p className="font-semibold text-slate-900">Governance & Legal Disclosures</p>
              <div className="flex flex-wrap gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="hover:text-slate-900 underline cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="hover:text-slate-900 underline cursor-pointer"
                >
                  Terms & Conditions
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModal('disclaimer')}
                  className="hover:text-slate-900 underline cursor-pointer"
                >
                  Oral-Care Disclaimer
                </button>
              </div>
              <p className="pt-2 text-slate-500">
                Customer Support Desk: care@aquasalivacare.com
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {product.brandName} Oral Care. All rights reserved.</p>
            <p>Educational content only · Not a substitute for professional dental care.</p>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900 capitalize">
                {legalModal === 'disclaimer' ? 'Oral-Care & Educational Disclaimer' : legalModal}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal dialog"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {legalModal === 'privacy' &&
                'Customer account data, support evidence uploads, and payment references are protected via role-based access control and processed solely to fulfill orders and customer care requests.'}
              {legalModal === 'terms' &&
                'AquaSalivacare storefront pricing, product availability, and order dispatches reflect live warehouse and fulfillment records.'}
              {legalModal === 'disclaimer' &&
                'Oral-care educational materials, anatomy simulations, and routine discovery tools on this site are for general informational purposes only and do not constitute medical or dental diagnosis.'}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
