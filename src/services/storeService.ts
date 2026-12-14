import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_CONFIG } from '../data/defaultStore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  Order,
  OrderStatus,
  OrderStatusRecord,
  Product,
  StoreConfig,
} from '../types/store';
import { sanitizeConfigForSave, sanitizeProductForSave } from '../utils/storeLogic';

const LS_CONFIG_KEY = 'koto_store_config_v1';
const LS_PRODUCTS_KEY = 'koto_store_products_v1';
const LS_ORDERS_KEY = 'koto_store_orders_v1';
const LS_CART_KEY = 'koto_store_cart_v1';

export function loadLocalConfig(): StoreConfig {
  try {
    const raw = localStorage.getItem(LS_CONFIG_KEY);
    if (!raw) return DEFAULT_STORE_CONFIG;
    const parsed = JSON.parse(raw) as StoreConfig;
    if (!parsed || !Array.isArray(parsed.sections) || parsed.sections.length === 0) {
      return DEFAULT_STORE_CONFIG;
    }
    return parsed;
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
}

export function saveLocalConfig(config: StoreConfig): void {
  try {
    localStorage.setItem(LS_CONFIG_KEY, JSON.stringify(sanitizeConfigForSave(config)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS_KEY);
    if (!raw) return DEFAULT_PRODUCTS;
    const parsed = JSON.parse(raw) as Product[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PRODUCTS;
    return parsed;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export function saveLocalProducts(products: Product[]): void {
  try {
    localStorage.setItem(
      LS_PRODUCTS_KEY,
      JSON.stringify(products.map(sanitizeProductForSave)),
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(LS_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(orders.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalCart(): string | null {
  try {
    return localStorage.getItem(LS_CART_KEY);
  } catch {
    return null;
  }
}

export function saveLocalCart(serialized: string): void {
  try {
    localStorage.setItem(LS_CART_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
}

export async function checkIsAdminUser(uid: string | undefined, email: string | null | undefined, emailVerified: boolean | undefined): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchStorefrontFromCloud(): Promise<{
  config: StoreConfig | null;
  products: Product[] | null;
}> {
  let cloudConfig: StoreConfig | null = null;
  let cloudProducts: Product[] | null = null;

  try {
    const configRef = doc(db, 'storeConfig', 'main');
    const configSnap = await getDoc(configRef);
    if (configSnap.exists()) {
      const data = configSnap.data();
      cloudConfig = {
        brandName: String(data.brandName || DEFAULT_STORE_CONFIG.brandName),
        promoEnabled: Boolean(data.promoEnabled),
        promoText: String(data.promoText ?? DEFAULT_STORE_CONFIG.promoText),
        accentColor: String(data.accentColor || DEFAULT_STORE_CONFIG.accentColor),
        surfaceMode: data.surfaceMode || DEFAULT_STORE_CONFIG.surfaceMode,
        headingFont: data.headingFont || DEFAULT_STORE_CONFIG.headingFont,
        borderRadius: data.borderRadius || DEFAULT_STORE_CONFIG.borderRadius,
        gridColumns: (data.gridColumns === 2 || data.gridColumns === 3 || data.gridColumns === 4) ? data.gridColumns : 3,
        cardAspect: data.cardAspect || DEFAULT_STORE_CONFIG.cardAspect,
        footerNote: String(data.footerNote ?? DEFAULT_STORE_CONFIG.footerNote),
        sections: Array.isArray(data.sections) ? data.sections : DEFAULT_STORE_CONFIG.sections,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'storeConfig/main');
  }

  try {
    const q = query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    if (!snap.empty) {
      cloudProducts = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          category: String(data.category || 'Heavyweight'),
          price: Number(data.price || 0),
          compareAtPrice: Number(data.compareAtPrice || 0),
          fabricWeight: String(data.fabricWeight || '280 GSM'),
          fit: String(data.fit || 'Relaxed'),
          description: String(data.description || ''),
          badge: String(data.badge || ''),
          imageUrl: String(data.imageUrl || ''),
          secondaryImageUrl: String(data.secondaryImageUrl || ''),
          colors: Array.isArray(data.colors) ? data.colors : [],
          sizes: Array.isArray(data.sizes) ? data.sizes : ['M', 'L'],
          stock: Number(data.stock || 0),
          featured: Boolean(data.featured),
          sortOrder: Number(data.sortOrder || 0),
        };
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  return { config: cloudConfig, products: cloudProducts };
}

export async function publishStoreConfigToCloud(config: StoreConfig): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in as Admin to publish to the cloud.');
  const clean = sanitizeConfigForSave(config);
  const path = 'storeConfig/main';
  try {
    await setDoc(doc(db, 'storeConfig', 'main'), {
      ...clean,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishProductsToCloud(
  products: Product[],
  deletedIds: string[],
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in as Admin to publish products.');
  const batch = writeBatch(db);
  for (const p of products.slice(0, 50)) {
    const clean = sanitizeProductForSave(p);
    const { id: _ignored, ...fields } = clean;
    batch.set(doc(db, 'products', clean.id), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  }
  for (const delId of deletedIds) {
    if (/^[a-zA-Z0-9_-]+$/.test(delId)) {
      batch.delete(doc(db, 'products', delId));
    }
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function deleteProductFromCloud(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function placeCloudOrder(order: Order): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required for cloud order.');
  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', order.id);
  const statusRef = doc(db, 'orderStatus', order.orderCode);

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  batch.set(orderRef, {
    orderCode: order.orderCode,
    customerUid: uid,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    shippingAddress: order.shippingAddress,
    city: order.city,
    postalCode: order.postalCode,
    paymentMethod: order.paymentMethod,
    items: order.items,
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    total: order.total,
    status: 'Pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(statusRef, {
    orderCode: order.orderCode,
    status: 'Pending',
    itemCount,
    total: order.total,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${order.id}`);
  }
}

export async function fetchOrdersForAdmin(): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtTs = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
      return {
        id: d.id,
        orderCode: String(data.orderCode || ''),
        customerUid: String(data.customerUid || ''),
        customerName: String(data.customerName || ''),
        customerEmail: String(data.customerEmail || ''),
        shippingAddress: String(data.shippingAddress || ''),
        city: String(data.city || ''),
        postalCode: String(data.postalCode || ''),
        paymentMethod: data.paymentMethod === 'card_demo' ? 'card_demo' : 'cod',
        items: Array.isArray(data.items) ? data.items : [],
        subtotal: Number(data.subtotal || 0),
        shippingCost: Number(data.shippingCost || 0),
        total: Number(data.total || 0),
        status: data.status || 'Pending',
        createdAtIso: createdAtTs.toISOString(),
        source: 'cloud',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchCustomerOrders(uid: string): Promise<Order[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('customerUid', '==', uid),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtTs = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
      return {
        id: d.id,
        orderCode: String(data.orderCode || ''),
        customerUid: String(data.customerUid || ''),
        customerName: String(data.customerName || ''),
        customerEmail: String(data.customerEmail || ''),
        shippingAddress: String(data.shippingAddress || ''),
        city: String(data.city || ''),
        postalCode: String(data.postalCode || ''),
        paymentMethod: data.paymentMethod === 'card_demo' ? 'card_demo' : 'cod',
        items: Array.isArray(data.items) ? data.items : [],
        subtotal: Number(data.subtotal || 0),
        shippingCost: Number(data.shippingCost || 0),
        total: Number(data.total || 0),
        status: data.status || 'Pending',
        createdAtIso: createdAtTs.toISOString(),
        source: 'cloud',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusInCloud(
  orderId: string,
  orderCode: string,
  nextStatus: OrderStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'orderStatus', orderCode), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function lookupOrderStatus(orderCode: string): Promise<OrderStatusRecord | null> {
  const cleanCode = orderCode.trim().toUpperCase();
  if (!/^KT-[0-9]{4,8}$/.test(cleanCode)) return null;

  // Check local orders first for instant response
  const localOrders = loadLocalOrders();
  const localMatch = localOrders.find((o) => o.orderCode.toUpperCase() === cleanCode);
  if (localMatch) {
    return {
      orderCode: localMatch.orderCode,
      status: localMatch.status,
      itemCount: localMatch.items.reduce((sum, i) => sum + i.quantity, 0),
      total: localMatch.total,
      updatedAtIso: localMatch.createdAtIso,
    };
  }

  try {
    const snap = await getDoc(doc(db, 'orderStatus', cleanCode));
    if (!snap.exists()) return null;
    const data = snap.data();
    const updatedTs = data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date();
    return {
      orderCode: String(data.orderCode || cleanCode),
      status: data.status || 'Pending',
      itemCount: Number(data.itemCount || 1),
      total: Number(data.total || 0),
      updatedAtIso: updatedTs.toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orderStatus/${cleanCode}`);
  }
}
