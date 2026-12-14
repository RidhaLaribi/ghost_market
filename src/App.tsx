import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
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
  checkIsAdminUser,
  fetchCustomerOrders,
  fetchOrdersForAdmin,
  fetchStorefrontFromCloud,
  loadLocalCart,
  loadLocalConfig,
  loadLocalOrders,
  loadLocalProducts,
  placeCloudOrder,
  publishProductsToCloud,
  publishStoreConfigToCloud,
  saveLocalCart,
  saveLocalConfig,
  saveLocalOrders,
  saveLocalProducts,
  updateOrderStatusInCloud,
} from './services/storeService';
import { CartItem, Order, OrderStatus, Product, StoreConfig } from './types/store';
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

  const [viewMode, setViewMode] = useState<'store' | 'admin'>('store');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [trackOrderCode, setTrackOrderCode] = useState('');

  const [authUser, setAuthUser] = useState<{
    uid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
  } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);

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

  const palette = useMemo(() => getThemePalette(config.surfaceMode), [config.surfaceMode]);
  const cartTotals = useMemo(() => calculateCartTotals(cart), [cart]);

  const handleUpdateConfig = (next: StoreConfig) => {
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
    if (order.source === 'cloud') {
      await placeCloudOrder(order);
    }
    const nextOrders = [order, ...orders];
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

  const handleNavigateSection = (sectionType: string) => {
    const el = document.getElementById(`section-${sectionType}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (viewMode === 'admin') {
    return (
      <AdminStudio
        config={config}
        products={products}
        orders={orders}
        currentUser={authUser}
        isAdmin={isAdmin}
        publishing={publishing}
        publishMessage={publishMessage}
        onUpdateConfig={handleUpdateConfig}
        onUpdateProducts={handleUpdateProducts}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onPublishCloud={handlePublishCloud}
        onResetDefaults={handleResetDefaults}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onCloseStudio={() => {
          window.scrollTo(0, 0);
          setViewMode('store');
        }}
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
        onOpenCart={() => setCartOpen(true)}
        onOpenTrackOrder={() => {
          setTrackOrderCode(orders[0]?.orderCode || '');
          setTrackOrderOpen(true);
        }}
        onOpenAdmin={() => {
          window.scrollTo(0, 0);
          setViewMode('admin');
        }}
        onNavigateSection={handleNavigateSection}
      />

      <StorefrontView
        config={config}
        products={products}
        palette={palette}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onQuickAdd={handleQuickAdd}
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
        onSignInGoogle={handleSignInGoogle}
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
