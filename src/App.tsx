import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminStudio } from './components/AdminStudio';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StorefrontView } from './components/StorefrontView';
import { StoreHeader } from './components/StoreHeader';
import { TrackOrderModal } from './components/TrackOrderModal';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_CONFIG } from './data/defaultStore';
import { auth, googleProvider } from './lib/firebase';
import {
  addAdminEmailToCloud,
  checkIsAdminUser,
  fetchAdminEntriesFromCloud,
  fetchCustomerOrders,
  fetchOrdersForAdmin,
  fetchStorefrontFromCloud,
  loadLocalCart,
  loadLocalConfig,
  loadLocalOrders,
  loadLocalProducts,
  loadThemeOverride,
  placeCloudOrder,
  publishProductsToCloud,
  publishStoreConfigToCloud,
  removeAdminEntryFromCloud,
  saveLocalCart,
  saveLocalConfig,
  saveLocalOrders,
  saveLocalProducts,
  saveThemeOverride,
  updateOrderStatusInCloud,
} from './services/storeService';
import {
  AdminAccessEntry,
  CartItem,
  Order,
  OrderStatus,
  Product,
  StoreConfig,
  SurfaceMode,
} from './types/store';
import {
  addToCart,
  calculateCartTotals,
  removeFromCart,
  updateCartQuantity,
} from './utils/storeLogic';
import { getThemePalette } from './utils/themeTokens';

function StorefrontApp() {
  const [config, setConfig] = useState<StoreConfig>(() => loadLocalConfig());
  const [products, setProducts] = useState<Product[]>(() => loadLocalProducts());
  const [deletedProductIds, setDeletedProductIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => loadLocalOrders());
  const [cart, setCart] = useState<CartItem[]>(() => {
    const raw = loadLocalCart();
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [viewMode, setViewMode] = useState<'store' | 'admin'>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'store',
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [trackOrderCode, setTrackOrderCode] = useState('');

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<{
    uid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
  } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEntries, setAdminEntries] = useState<AdminAccessEntry[]>([]);
  const [themeOverride, setThemeOverride] = useState<'dark' | 'light' | null>(() =>
    loadThemeOverride(),
  );
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setViewMode(window.location.pathname === '/admin' ? 'admin' : 'store');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (nextMode: 'store' | 'admin') => {
    const targetPath = nextMode === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo(0, 0);
    setViewMode(nextMode);
  };

  // Persist local cart
  useEffect(() => {
    saveLocalCart(JSON.stringify(cart));
  }, [cart]);

  // Sync document title with admin brandName
  useEffect(() => {
    document.title = `${config.brandName} — Heavyweight T-Shirt Atelier`;
  }, [config.brandName]);

  // Initial public storefront load from Firestore (gracefully keeps local/default if empty)
  useEffect(() => {
    let active = true;
    fetchStorefrontFromCloud()
      .then(({ config: cloudConfig, products: cloudProducts }) => {
        if (!active) return;
        if (cloudConfig) {
          setConfig(cloudConfig);
          saveLocalConfig(cloudConfig);
        }
        if (cloudProducts && cloudProducts.length > 0) {
          setProducts(cloudProducts);
          saveLocalProducts(cloudProducts);
        }
      })
      .catch(() => {
        // Keep local/default storefront state cleanly
      });
    return () => {
      active = false;
    };
  }, []);

  // Auth subscription & orders hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthUser(null);
        setIsAdmin(false);
        setAdminEntries([]);
        setAuthReady(true);
        setOrders(loadLocalOrders());
        return;
      }
      setAuthUser({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        emailVerified: user.emailVerified,
      });
      const adminStatus = await checkIsAdminUser(
        user.uid,
        user.email,
        user.emailVerified,
      );
      setIsAdmin(adminStatus);
      setAuthReady(true);

      if (adminStatus) {
        fetchAdminEntriesFromCloud()
          .then((entries) => setAdminEntries(entries))
          .catch(() => setAdminEntries([]));
      } else {
        setAdminEntries([]);
      }

      try {
        const cloudOrders = adminStatus
          ? await fetchOrdersForAdmin()
          : await fetchCustomerOrders(user.uid);
        const localOrders = loadLocalOrders();
        const merged = [
          ...cloudOrders,
          ...localOrders.filter(
            (lo) => !cloudOrders.some((co) => co.orderCode === lo.orderCode),
          ),
        ];
        setOrders(merged);
      } catch {
        setOrders(loadLocalOrders());
      }
    });
    return unsub;
  }, []);

  const effectiveSurfaceMode: SurfaceMode =
    themeOverride === 'dark'
      ? 'charcoal'
      : themeOverride === 'light'
        ? 'chalk'
        : config.surfaceMode;

  const palette = useMemo(
    () => getThemePalette(effectiveSurfaceMode),
    [effectiveSurfaceMode],
  );
  const cartTotals = useMemo(() => calculateCartTotals(cart), [cart]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', palette.isDark);
    document.documentElement.style.colorScheme = palette.isDark ? 'dark' : 'light';
  }, [palette.isDark]);

  const handleToggleTheme = () => {
    const nextOverride: 'dark' | 'light' = palette.isDark ? 'light' : 'dark';
    setThemeOverride(nextOverride);
    saveThemeOverride(nextOverride);
  };

  const handleUpdateConfig = (next: StoreConfig) => {
    if (next.surfaceMode !== config.surfaceMode) {
      setThemeOverride(null);
      saveThemeOverride(null);
    }
    setConfig(next);
    saveLocalConfig(next);
    setPublishMessage(null);
  };

  const handleUpdateProducts = (next: Product[], deletedId?: string) => {
    setProducts(next);
    saveLocalProducts(next);
    if (deletedId) {
      setDeletedProductIds((prev) =>
        prev.includes(deletedId) ? prev : [...prev, deletedId],
      );
    }
    setPublishMessage(null);
  };

  const handleSignInGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // Popup closed or blocked
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handlePublishCloud = async () => {
    if (!isAdmin) return;
    setPublishing(true);
    setPublishMessage(null);
    try {
      await publishStoreConfigToCloud(config);
      await publishProductsToCloud(products, deletedProductIds);
      setDeletedProductIds([]);
      setPublishMessage('Published live');
      setTimeout(() => setPublishMessage(null), 3500);
    } finally {
      setPublishing(false);
    }
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_STORE_CONFIG);
    setProducts(DEFAULT_PRODUCTS);
    saveLocalConfig(DEFAULT_STORE_CONFIG);
    saveLocalProducts(DEFAULT_PRODUCTS);
    setPublishMessage(null);
  };

  const handleAddToCart = (
    product: Product,
    colorName: string,
    colorHex: string,
    size: string,
    quantity: number,
  ) => {
    setCart((prev) => addToCart(prev, product, colorName, colorHex, size, quantity));
  };

  const handleQuickAdd = (product: Product) => {
    const color = product.colors[0] || { name: 'Default', hex: '#1E1F22' };
    const size = product.sizes[0] || 'M';
    setCart((prev) => addToCart(prev, product, color.name, color.hex, size, 1));
    setCartOpen(true);
  };

  const handlePlaceOrder = async (order: Order) => {
    let savedOrder = order;
    try {
      await placeCloudOrder(order);
    } catch {
      savedOrder = { ...order, source: 'local' };
    }
    const nextOrders = [savedOrder, ...orders];
    setOrders(nextOrders);
    saveLocalOrders(nextOrders);
    setCart([]);
  };

  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    if (order.source === 'cloud' && isAdmin) {
      await updateOrderStatusInCloud(order.id, order.orderCode, nextStatus);
    }
    const nextOrders = orders.map((o) =>
      o.id === order.id ? { ...o, status: nextStatus } : o,
    );
    setOrders(nextOrders);
    saveLocalOrders(nextOrders);
  };

  const handleAddAdminEmail = async (email: string) => {
    const created = await addAdminEmailToCloud(email);
    setAdminEntries((prev) => [
      created,
      ...prev.filter((item) => !(item.kind === 'email' && item.id === created.id)),
    ]);
  };

  const handleRemoveAdminEntry = async (entry: AdminAccessEntry) => {
    await removeAdminEntryFromCloud(entry);
    setAdminEntries((prev) =>
      prev.filter((item) => !(item.kind === entry.kind && item.id === entry.id)),
    );
  };

  const handleNavigateSection = (sectionType: string) => {
    const el = document.getElementById(`section-${sectionType}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (viewMode === 'admin') {
    if (!authReady || !isAdmin) {
      return (
        <AdminAuthGate
          config={config}
          palette={palette}
          authReady={authReady}
          currentUser={authUser}
          onSignInGoogle={handleSignInGoogle}
          onSignOut={handleSignOut}
          onBackToStore={() => navigateTo('store')}
        />
      );
    }

    return (
      <AdminStudio
        config={config}
        products={products}
        orders={orders}
        adminEntries={adminEntries}
        currentUser={authUser}
        isAdmin={isAdmin}
        publishing={publishing}
        publishMessage={publishMessage}
        onUpdateConfig={handleUpdateConfig}
        onUpdateProducts={handleUpdateProducts}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onAddAdminEmail={handleAddAdminEmail}
        onRemoveAdminEntry={handleRemoveAdminEntry}
        onPublishCloud={handlePublishCloud}
        onResetDefaults={handleResetDefaults}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onCloseStudio={() => navigateTo('store')}
      />
    );
  }

  return (
    <div
      id="top"
      className="min-h-screen transition-colors"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
      }}
    >
      <StoreHeader
        config={config}
        palette={palette}
        cartCount={cartTotals.itemCount}
        isAdmin={isAdmin}
        onToggleTheme={handleToggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onOpenTrackOrder={() => {
          setTrackOrderCode(orders[0]?.orderCode || '');
          setTrackOrderOpen(true);
        }}
        onOpenAdmin={() => navigateTo('admin')}
        onNavigateSection={handleNavigateSection}
      />

      <StorefrontView
        config={config}
        products={products}
        palette={palette}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onQuickAdd={handleQuickAdd}
        onOpenAdmin={() => navigateTo('admin')}
      />

      <ProductDetailModal
        product={selectedProduct}
        config={config}
        palette={palette}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        config={config}
        palette={palette}
        currentUser={authUser}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(key, delta) => setCart((prev) => updateCartQuantity(prev, key, delta))}
        onRemoveItem={(key) => setCart((prev) => removeFromCart(prev, key))}
        onPlaceOrder={handlePlaceOrder}
        onTrackCreatedOrder={(code) => {
          setTrackOrderCode(code);
          setTrackOrderOpen(true);
        }}
      />

      <TrackOrderModal
        open={trackOrderOpen}
        initialOrderCode={trackOrderCode}
        recentOrders={orders}
        config={config}
        palette={palette}
        onClose={() => setTrackOrderOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
