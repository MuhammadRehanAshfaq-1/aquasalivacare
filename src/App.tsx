import { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api';
import type {
  CartItem,
  NotificationItem,
  Order,
  PaymentTransaction,
  Product,
  Role,
  ShippingDetails,
  Ticket,
  UserProfile,
} from './lib/commerce';
import { DEFAULT_PRODUCT_CONFIG, type ProductConfig } from './lib/oralCare';
import { Navbar, NAV_SECTIONS, type AppViewMode } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductIntroAndBenefits } from './components/ProductIntroAndBenefits';
import { OralAnatomySimulation } from './components/OralAnatomySimulation';
import { FormulaAndShowcase } from './components/FormulaAndShowcase';
import { UsageQuizComparison } from './components/UsageQuizComparison';
import { LifestyleQualityHub } from './components/LifestyleQualityHub';
import { ConversionAndFooter } from './components/ConversionAndFooter';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { CustomerPortalView, type CustomerTab } from './components/CustomerPortalView';
import { AdminConsoleView } from './components/AdminConsoleView';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const product: ProductConfig = DEFAULT_PRODUCT_CONFIG;
  const [viewMode, setViewMode] = useState<AppViewMode>('brand');
  const [portalTab, setPortalTab] = useState<CustomerTab>('overview');
  const [activeSection, setActiveSection] = useState<string>('home');

  // In-memory session token & profile (never written to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Commerce, orders, tickets & notifications state
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await api.getProducts();
      setCatalogProducts(res.products);
    } catch {
      // keep existing catalog if transient failure
    }
  }, []);

  const refreshAccountData = useCallback(async (activeToken: string | null) => {
    if (!activeToken) {
      setOrders([]);
      setTickets([]);
      setNotifications([]);
      return;
    }
    try {
      const [ordRes, tktRes, notifRes] = await Promise.all([
        api.getOrders(activeToken),
        api.getTickets(activeToken),
        api.getNotifications(activeToken),
      ]);
      setOrders(ordRes.orders);
      setTickets(tktRes.tickets);
      setNotifications(notifRes.notifications);
    } catch {
      // ignore if token changed or expired
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    refreshAccountData(token);
  }, [token, refreshAccountData]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (viewMode !== 'brand') return;
    const ids = [...NAV_SECTIONS.map((s) => s.id), 'where-to-buy'];
    const handleScroll = () => {
      const offset = 140;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [viewMode]);

  // Cart Actions
  const handleAddToCart = (sku: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === sku.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === sku.id
            ? { ...i, quantity: Math.min(sku.stock, i.quantity + 1) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: sku.id,
          name: sku.name,
          sku: sku.sku,
          price: sku.price,
          quantity: 1,
          image: sku.image,
          volume: sku.volume,
        },
      ];
    });
  };

  const handleUpdateQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    const maxStock = catalogProducts.find((p) => p.id === productId)?.stock ?? 99;
    setCartItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(maxStock, quantity) } : i
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  // Auth Actions
  const handleLogin = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setToken(res.token);
    setUser(res.user);
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    const res = await api.register(name, email, password);
    setToken(res.token);
    setUser(res.user);
  };

  const handleDemoLogin = async (role: Role) => {
    const res = await api.demoLogin(role);
    setToken(res.token);
    setUser(res.user);
  };

  const handleAdminUnlocked = (nextToken: string, adminUser: UserProfile) => {
    setToken(nextToken);
    setUser(adminUser);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setOrders([]);
    setTickets([]);
    setNotifications([]);
  };

  const handlePlaceOrder = async (
    shipping: ShippingDetails
  ): Promise<{ order: Order; payment: PaymentTransaction; consolidated?: boolean }> => {
    const res = await api.createOrder(
      token,
      cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      shipping
    );
    setCatalogProducts(res.products);
    setCartItems([]);
    if (token) {
      await refreshAccountData(token);
    } else {
      setOrders((prev) => [res.order, ...prev.filter((o) => o.id !== res.order.id)]);
    }
    return { order: res.order, payment: res.payment, consolidated: res.consolidated };
  };

  const handleUpdateProfile = async (
    data: Partial<Pick<UserProfile, 'name' | 'phone' | 'address' | 'city' | 'postalCode' | 'emailAlerts'>>
  ) => {
    if (!token) return;
    const res = await api.updateProfile(token, data);
    setUser(res.user);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className={`min-h-screen ${
        viewMode === 'brand'
          ? 'bg-[#F8FAFC] text-slate-900'
          : viewMode === 'checkout'
            ? 'bg-[#F8FAFC] text-slate-900'
            : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Navbar
        brandName={product.brandName}
        activeSection={activeSection}
        viewMode={viewMode}
        cartCount={cartCount}
        user={user}
        onChangeView={setViewMode}
        onScrollTo={scrollToSection}
        onOpenCart={() => setCartOpen(true)}
      />

      {viewMode === 'brand' && (
        <main>
          <HeroSection
            product={product}
            onExploreProduct={() => scrollToSection('product')}
            onDiscoverBenefits={() => scrollToSection('benefits')}
          />

          <ProductIntroAndBenefits product={product} />

          <OralAnatomySimulation />

          <FormulaAndShowcase product={product} />

          <UsageQuizComparison
            product={product}
            onScrollToWhereToBuy={() => scrollToSection('where-to-buy')}
          />

          <LifestyleQualityHub product={product} />

          <ConversionAndFooter
            product={product}
            catalogProducts={catalogProducts}
            cartCount={cartCount}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartOpen(true)}
            onOpenPortal={() => {
              setViewMode('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAdmin={() => {
              setViewMode('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onScrollTo={scrollToSection}
          />
        </main>
      )}

      {viewMode === 'checkout' && (
        <main className="min-h-[calc(100vh-4rem)]">
          <CheckoutView
            items={cartItems}
            user={user}
            token={token}
            onBackToCatalog={() => {
              setViewMode('brand');
              setTimeout(() => scrollToSection('where-to-buy'), 60);
            }}
            onPlaceOrder={handlePlaceOrder}
            onViewOrders={() => {
              setPortalTab('orders');
              setViewMode('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      )}

      {viewMode === 'portal' && (
        <div className="min-h-[calc(100vh-4rem)]">
          <CustomerPortalView
            activeTab={portalTab}
            onChangeTab={setPortalTab}
            user={user}
            token={token}
            orders={orders}
            tickets={tickets}
            notifications={notifications}
            onOpenAuth={() => setAuthModalOpen(true)}
            onDemoLogin={handleDemoLogin}
            onLogout={handleLogout}
            onRefreshData={() => refreshAccountData(token)}
            onUpdateProfile={handleUpdateProfile}
            onGoToCatalog={() => {
              setViewMode('brand');
              setTimeout(() => scrollToSection('where-to-buy'), 60);
            }}
          />
        </div>
      )}

      {viewMode === 'admin' && (
        <div className="min-h-[calc(100vh-4rem)]">
          <AdminConsoleView
            user={user}
            token={token}
            products={catalogProducts}
            onAdminUnlocked={handleAdminUnlocked}
            onDemoLogin={handleDemoLogin}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
            onRefreshStorefront={loadProducts}
          />
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setViewMode('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoLogin={handleDemoLogin}
      />
    </div>
  );
}
