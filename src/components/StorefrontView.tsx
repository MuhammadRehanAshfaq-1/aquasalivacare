import { useMemo, useState } from 'react';
import { Search, Plus, Check, X, Sparkles } from 'lucide-react';
import type { Product } from '../lib/commerce';
import { Button } from './Button';

interface StorefrontViewProps {
  products: Product[];
  loading: boolean;
  onAddToCart: (product: Product, quantity?: number) => void;
  onGoToOrders: () => void;
  onGoToSupport: () => void;
}

const CATEGORIES: Array<'All' | Product['category']> = [
  'All',
  'Daily Rinse',
  'Whitening',
  'Sensitive Care',
  'Travel & Refill',
  'Sets & Bundles',
];

function ResilientImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-teal-900/10 via-slate-100 to-slate-200 flex flex-col items-center justify-center p-6 text-center`}
      >
        <Sparkles className="w-6 h-6 text-teal-800 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600">{alt}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function StorefrontView({
  products,
  loading,
  onAddToCart,
  onGoToOrders,
  onGoToSupport,
}: StorefrontViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | Product['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.keyActives.some((a) => a.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [products, selectedCategory, searchQuery]);

  const triggerAdd = (product: Product, qty: number = 1) => {
    onAddToCart(product, qty);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-teal-800 mb-3">
              Botanical Oral Apothecary · San Francisco
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.12] mb-5">
              Clinical mineral care for daily enamel repair.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
              Formulated with 10% biomimetic nano-hydroxyapatite, cold-pressed Mitcham peppermint,
              and soothing chamomile hydrosol. Zero alcohol, zero sulfates, zero synthetic dyes.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Shop Formulations
              </Button>
              <Button variant="outline" size="lg" onClick={onGoToOrders}>
                Track Orders
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ResilientImage
                src="/src/assets/images/aquasaliva_hero_bottle_1796450133778.jpg"
                alt="AquaSalivacare flagship all-rounder mouthwash bottle"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 3-column clinical proof strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm font-semibold text-slate-900">10% Nano-Hydroxyapatite</p>
            <p className="text-sm text-slate-600 mt-1">
              Biomimetic mineral lattice fills microscopic enamel fissures during a 30-second rinse.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">0% Alcohol & Microbiome Safe</p>
            <p className="text-sm text-slate-600 mt-1">
              Buffered to pH 7.4 to neutralize acid erosion without stripping beneficial oral flora.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Complimentary Courier Over $45</p>
            <p className="text-sm text-slate-600 mt-1">
              UV-shielded apothecary glass dispatched within 24 hours with guaranteed seal care.
            </p>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section
        id="catalog-section"
        className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              Formulation Catalog
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Direct-from-lab batches with real-time warehouse availability.
            </p>
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="catalog-search" className="sr-only">
              Search formulations
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rinse, active, or SKU..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>
        </div>

        {products.length > 1 && (
          <div
            role="tablist"
            aria-label="Product categories"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit mb-8"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/2 bg-slate-200 rounded" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded" />
                  <div className="h-9 w-full bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="text-base font-medium text-slate-900">
              No formulations match your current filter.
            </p>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              Clear your search term or switch back to all formulations.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              const isAdded = recentlyAddedId === product.id;
              return (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProduct(product);
                      setDetailQty(1);
                    }}
                    className="aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700"
                    aria-label={`View details for ${product.name}`}
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.volume}</span>
                      </div>

                      <div className="mt-1.5 flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold leading-snug text-slate-900">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProduct(product);
                              setDetailQty(1);
                            }}
                            className="text-left hover:text-teal-800 transition-colors cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <span className="font-mono-tabular text-sm font-medium text-slate-900 shrink-0 pt-0.5">
                          ${product.price.toFixed(2)}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
                        {product.subtitle}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          outOfStock
                            ? 'text-red-700'
                            : product.stock < 10
                              ? 'text-amber-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {outOfStock
                          ? 'Out of stock'
                          : product.stock < 10
                            ? `Low stock · ${product.stock} left`
                            : `In stock · ${product.stock} units`}
                      </span>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedProduct(product);
                            setDetailQty(1);
                          }}
                        >
                          Details
                        </Button>
                        <Button
                          variant={isAdded ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={outOfStock}
                          onClick={() => triggerAdd(product, 1)}
                          aria-label={`Add ${product.name} to bag`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              Add
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Customer Service & Quality Guarantee Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200">
        <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Dedicated Clinical Support & Batch Guarantee
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
              Every apothecary bottle carries a batch traceability code. Need to update a delivery,
              request a wholesale invoice, or report transit seal damage with photo evidence? Our
              customer care team tracks every request under strict SLA response commitments.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Button variant="outline" onClick={onGoToOrders}>
              My Orders
            </Button>
            <Button variant="primary" onClick={onGoToSupport}>
              Open Support Portal
            </Button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>AquaSalivacare Oral Care · Formulation & Quality Lab</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onGoToOrders}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Order Tracking
            </button>
            <button
              type="button"
              onClick={onGoToSupport}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Customer Support
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="aspect-[4/3] md:aspect-auto bg-slate-100">
              <ResilientImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    <span>{selectedProduct.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-tabular">{selectedProduct.sku}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    aria-label="Close product details"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 id="pdp-title" className="font-display text-2xl font-semibold text-slate-900 mt-2">
                  {selectedProduct.name}
                </h3>
                <p className="font-mono-tabular text-lg font-semibold text-teal-900 mt-1">
                  ${selectedProduct.price.toFixed(2)}{' '}
                  <span className="font-sans text-xs font-normal text-slate-500">
                    / {selectedProduct.volume}
                  </span>
                </p>

                <p className="text-sm text-slate-600 leading-relaxed mt-4">
                  {selectedProduct.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-900 mb-1.5">Key Actives</p>
                  <p className="text-xs text-slate-600">
                    {selectedProduct.keyActives.join(' · ')}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">{selectedProduct.clinicalNote}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center border border-slate-300 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 py-2 text-sm font-mono-tabular text-slate-900">
                    {detailQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDetailQty((q) => Math.min(Math.max(1, selectedProduct.stock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <Button
                  variant="primary"
                  className="flex-1"
                  disabled={selectedProduct.stock <= 0}
                  onClick={() => {
                    triggerAdd(selectedProduct, detailQty);
                    setSelectedProduct(null);
                  }}
                >
                  {selectedProduct.stock <= 0
                    ? 'Out of Stock'
                    : `Add to Bag · $${(selectedProduct.price * detailQty).toFixed(2)}`}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
