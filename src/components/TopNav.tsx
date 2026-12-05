import { ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../lib/commerce';
import { Button } from './Button';

export type AppSection = 'storefront' | 'checkout' | 'orders' | 'support' | 'account' | 'admin';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
}

export function TopNav({
  activeSection,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (section: AppSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer pb-0.5 border-b-2 ${
      active
        ? 'text-teal-900 border-teal-800'
        : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-[#F8FAFB]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('storefront')}
          className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700 rounded"
        >
          AquaSalivacare
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => handleNav('storefront')}
            className={navLinkClass(activeSection === 'storefront' || activeSection === 'checkout')}
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => handleNav('orders')}
            className={navLinkClass(activeSection === 'orders')}
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => handleNav('support')}
            className={navLinkClass(activeSection === 'support')}
          >
            Support
          </button>
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={navLinkClass(activeSection === 'admin')}
          >
            Operations
          </button>
          <button
            type="button"
            onClick={() => (user ? handleNav('account') : onOpenAuth())}
            className={navLinkClass(activeSection === 'account')}
          >
            {user ? user.name.split(' ')[0] : 'Sign In'}
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </Button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNav('storefront')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => handleNav('orders')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => handleNav('support')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Support
          </button>
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Operations
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (user) {
                onNavigate('account');
              } else {
                onOpenAuth();
              }
            }}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-teal-800 hover:bg-slate-50"
          >
            {user ? `Account (${user.name})` : 'Sign In / Switch Role'}
          </button>
        </nav>
      )}
    </header>
  );
}
