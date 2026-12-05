import { useEffect, useState } from 'react';
import { Lock, Menu, ShoppingBag, User, X } from 'lucide-react';
import type { UserProfile } from '../lib/commerce';

export interface NavSection {
  id: string;
  label: string;
}

export const NAV_SECTIONS: NavSection[] = [
  { id: 'home', label: 'Home' },
  { id: 'product', label: 'Product' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'science', label: 'Formula' },
  { id: 'oral-health', label: 'Oral Health' },
  { id: 'faq', label: 'FAQ' },
];

export type AppViewMode = 'brand' | 'portal' | 'admin' | 'checkout';

interface NavbarProps {
  brandName: string;
  activeSection: string;
  viewMode: AppViewMode;
  cartCount: number;
  user: UserProfile | null;
  onChangeView: (view: AppViewMode) => void;
  onScrollTo: (id: string) => void;
  onOpenCart: () => void;
}

export function Navbar({
  brandName,
  activeSection,
  viewMode,
  cartCount,
  user,
  onChangeView,
  onScrollTo,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    if (viewMode !== 'brand') {
      onChangeView('brand');
      setTimeout(() => onScrollTo(id), 60);
    } else {
      onScrollTo(id);
    }
  };

  const handleViewSwitch = (view: AppViewMode) => {
    setMobileOpen(false);
    onChangeView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Logo */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="group flex items-center gap-2 text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700 rounded"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-teal-700 transition-transform duration-300 group-hover:scale-110"
          >
            <path
              d="M12 2.5C12 2.5 5.5 10.2 5.5 14.8C5.5 18.4 8.4 21.5 12 21.5C15.6 21.5 18.5 18.4 18.5 14.8C18.5 10.2 12 2.5 12 2.5Z"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <path
              d="M9 15.2C9 16.9 10.3 18.2 12 18.2"
              stroke="#0D9488"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-lg font-semibold tracking-wider">{brandName}</span>
        </button>

        {/* Zone 2: Single-line Primary Sections */}
        <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-4">
          {NAV_SECTIONS.map((item) => {
            const active = viewMode === 'brand' && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`text-xs font-medium tracking-wide whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'text-teal-800 border-teal-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleLinkClick('where-to-buy')}
            className={`text-xs font-medium tracking-wide whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors duration-150 cursor-pointer ${
              viewMode === 'brand' && activeSection === 'where-to-buy'
                ? 'text-teal-800 border-teal-700'
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Shop
          </button>
        </nav>

        {/* Zone 3: Enterprise Portal Switches, Cart & Admin Unlock */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleViewSwitch('portal')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              viewMode === 'portal'
                ? 'bg-teal-50 border-teal-700 text-teal-900'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-teal-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            {user && user.role === 'customer' ? user.name.split(' ')[0] : 'Customer Portal'}
          </button>

          <button
            type="button"
            onClick={() => handleViewSwitch('admin')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              viewMode === 'admin'
                ? 'bg-amber-50 border-amber-500 text-amber-900'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-amber-500 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Admin
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${cartCount} items)`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold whitespace-nowrap shrink-0 hover:border-teal-700 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
            <span className="font-mono-tabular">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('where-to-buy')}
            className="px-3.5 py-1.5 rounded-lg bg-teal-800 text-white text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 hover:bg-teal-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Order
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <div className="h-[2px] w-full bg-slate-200">
        <div
          className="h-full bg-gradient-to-r from-teal-700 to-cyan-600 transition-transform duration-75 origin-left"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_SECTIONS.map((item) => {
              const active = viewMode === 'brand' && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                    active ? 'bg-teal-50 text-teal-800' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('where-to-buy')}
              className="text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Shop & Order
            </button>
          </div>
          <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleViewSwitch('portal')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-semibold text-teal-800"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              Customer Portal
            </button>
            <button
              type="button"
              onClick={() => handleViewSwitch('admin')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-semibold text-amber-800"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Admin Unlock
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
