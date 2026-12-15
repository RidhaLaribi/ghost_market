import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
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
import { DEFAULT_LANGUAGE } from '../i18n/translations';
import {
  AdminAccessEntry,
  AppLanguage,
  Order,
  OrderStatus,
  OrderStatusRecord,
  Product,
  StoreConfig,
} from '../types/store';
import {
  normalizeAdminEmail,
  sanitizeConfigForSave,
  sanitizeProductForSave,
} from '../utils/storeLogic';

const LS_CONFIG_KEY = 'ghosts_style_config_v2';
const LS_PRODUCTS_KEY = 'ghosts_style_products_v2';
const LS_ORDERS_KEY = 'ghosts_style_orders_v2';
const LS_CART_KEY = 'koto_store_cart_v1';
const LS_THEME_KEY = 'ghosts_style_theme_v1';
const LS_LANGUAGE_KEY = 'ghosts_style_lang_v1';

export function loadLanguagePreference(): AppLanguage {
  try {
    const val = localStorage.getItem(LS_LANGUAGE_KEY);
    if (val === 'dz' || val === 'en' || val === 'ar') return val;
    return DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function saveLanguagePreference(lang: AppLanguage): void {
  try {
    localStorage.setItem(LS_LANGUAGE_KEY, lang);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadThemeOverride(): 'dark' | 'light' | null {
  try {
    const val = localStorage.getItem(LS_THEME_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function saveThemeOverride(mode: 'dark' | 'light' | null): void {
  try {
    if (!mode) {
      localStorage.removeItem(LS_THEME_KEY);
    } else {
      localStorage.setItem(LS_THEME_KEY, mode);
    }
  } catch {
    // Ignore storage quota errors
  }
}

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

export async function checkIsAdminUser(
  uid: string | undefined,
  email: string | null | undefined,
  emailVerified: boolean | undefined,
): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  const normalizedEmail = email ? normalizeAdminEmail(email) : '';
  if (normalizedEmail && normalizedEmail === normalizeAdminEmail(ADMIN_EMAIL)) {
    return true;
  }
  try {
    const uidSnap = await getDoc(doc(db, 'admins', uid));
    if (uidSnap.exists()) return true;
    if (normalizedEmail) {
      const emailSnap = await getDoc(doc(db, 'adminEmails', normalizedEmail));
      if (emailSnap.exists()) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function fetchAdminEntriesFromCloud(): Promise<AdminAccessEntry[]> {
  const entries: AdminAccessEntry[] = [];
  try {
    const emailSnap = await getDocs(query(collection(db, 'adminEmails'), limit(50)));
    emailSnap.docs.forEach((d) => {
      const data = d.data();
      const ts = data.addedAt?.toDate ? data.addedAt.toDate() : new Date();
      entries.push({
        id: d.id,
        email: String(data.email || d.id),
        addedByEmail: data.addedByEmail ? String(data.addedByEmail) : undefined,
        addedAtIso: ts.toISOString(),
        kind: 'email',
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminEmails');
  }

  try {
    const uidSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
    uidSnap.docs.forEach((d) => {
      const data = d.data();
      const ts = data.addedAt?.toDate ? data.addedAt.toDate() : new Date();
      entries.push({
        id: d.id,
        email: String(data.email || d.id),
        addedAtIso: ts.toISOString(),
        kind: 'uid',
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }

  return entries.sort((a, b) => b.addedAtIso.localeCompare(a.addedAtIso));
}

export async function addAdminEmailToCloud(rawEmail: string): Promise<AdminAccessEntry> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in as an administrator first.');
  const normalized = normalizeAdminEmail(rawEmail);
  const path = `adminEmails/${normalized}`;
  try {
    await setDoc(doc(db, 'adminEmails', normalized), {
      email: normalized,
      addedBy: uid,
      addedByEmail: auth.currentUser?.email || ADMIN_EMAIL,
      addedAt: serverTimestamp(),
    });
    return {
      id: normalized,
      email: normalized,
      addedByEmail: auth.currentUser?.email || ADMIN_EMAIL,
      addedAtIso: new Date().toISOString(),
      kind: 'email',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminEntryFromCloud(entry: AdminAccessEntry): Promise<void> {
  if (entry.kind === 'owner') return;
  const colName = entry.kind === 'email' ? 'adminEmails' : 'admins';
  try {
    await deleteDoc(doc(db, colName, entry.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${colName}/${entry.id}`);
  }
}

function mapCloudConfig(data: DocumentData): StoreConfig {
  return {
    brandName: String(data.brandName || DEFAULT_STORE_CONFIG.brandName),
    promoEnabled: Boolean(data.promoEnabled),
    promoText: String(data.promoText ?? DEFAULT_STORE_CONFIG.promoText),
    accentColor: String(data.accentColor || DEFAULT_STORE_CONFIG.accentColor),
    surfaceMode: data.surfaceMode || DEFAULT_STORE_CONFIG.surfaceMode,
    headingFont: data.headingFont || DEFAULT_STORE_CONFIG.headingFont,
    borderRadius: data.borderRadius || DEFAULT_STORE_CONFIG.borderRadius,
    gridColumns:
      data.gridColumns === 2 || data.gridColumns === 3 || data.gridColumns === 4
        ? data.gridColumns
        : 3,
    cardAspect: data.cardAspect || DEFAULT_STORE_CONFIG.cardAspect,
    footerNote: String(data.footerNote ?? DEFAULT_STORE_CONFIG.footerNote),
    sections: Array.isArray(data.sections)
      ? data.sections
      : DEFAULT_STORE_CONFIG.sections,
    ...(data.translations && typeof data.translations === 'object'
      ? { translations: data.translations }
      : {}),
  };
}

function mapCloudProduct(id: string, data: DocumentData): Product {
  return {
    id,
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
    ...(data.translations && typeof data.translations === 'object'
      ? { translations: data.translations }
      : {}),
  };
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
      cloudConfig = mapCloudConfig(configSnap.data());
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'storeConfig/main');
  }

  try {
    const q = query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    if (!snap.empty) {
      cloudProducts = snap.docs.map((d) => mapCloudProduct(d.id, d.data()));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  return { config: cloudConfig, products: cloudProducts };
}

export function subscribeStorefrontFromCloud(
  onConfig: (config: StoreConfig) => void,
  onProducts: (products: Product[]) => void,
): () => void {
  const unsubConfig = onSnapshot(
    doc(db, 'storeConfig', 'main'),
    (snap) => {
      if (snap.exists()) {
        onConfig(mapCloudConfig(snap.data()));
      }
    },
    () => {
      // Gracefully keep local/default storefront state if offline or unavailable
    },
  );

  const productsQuery = query(
    collection(db, 'products'),
    orderBy('sortOrder', 'asc'),
    limit(50),
  );
  const unsubProducts = onSnapshot(
    productsQuery,
    (snap) => {
      if (!snap.empty) {
        onProducts(snap.docs.map((d) => mapCloudProduct(d.id, d.data())));
      }
    },
    () => {
      // Gracefully keep local/default storefront state if offline or unavailable
    },
  );

  return () => {
    unsubConfig();
    unsubProducts();
  };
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

  const boundedProducts = products.slice(0, 50);
  const validDeletes = deletedIds.filter((delId) => /^[a-zA-Z0-9_-]+$/.test(delId));

  try {
    // Commit in chunks of 5 documents so multiple uploaded photos never hit batch limits
    const CHUNK_SIZE = 5;
    for (let i = 0; i < boundedProducts.length; i += CHUNK_SIZE) {
      const chunk = boundedProducts.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const p of chunk) {
        const clean = sanitizeProductForSave(p);
        const { id: _ignored, ...fields } = clean;
        batch.set(doc(db, 'products', clean.id), {
          ...fields,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    if (validDeletes.length > 0) {
      const delBatch = writeBatch(db);
      for (const delId of validDeletes) {
        delBatch.delete(doc(db, 'products', delId));
      }
      await delBatch.commit();
    }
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
  const uid = auth.currentUser?.uid || 'guest';
  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', order.id);
  const statusRef = doc(db, 'orderStatus', order.orderCode);

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  batch.set(orderRef, {
    orderCode: order.orderCode,
    customerUid: uid,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    wilayaCode: order.wilayaCode,
    wilayaName: order.wilayaName,
    commune: order.commune,
    deliveryType: order.deliveryType,
    shippingAddress: order.shippingAddress,
    paymentMethod: 'cod',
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
        customerPhone: String(data.customerPhone || data.customerEmail || ''),
        wilayaCode: String(data.wilayaCode || '16'),
        wilayaName: String(data.wilayaName || data.city || 'Alger'),
        commune: String(data.commune || ''),
        deliveryType: data.deliveryType === 'stop_desk' ? 'stop_desk' : 'home',
        shippingAddress: String(data.shippingAddress || ''),
        paymentMethod: 'cod',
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
        customerPhone: String(data.customerPhone || data.customerEmail || ''),
        wilayaCode: String(data.wilayaCode || '16'),
        wilayaName: String(data.wilayaName || data.city || 'Alger'),
        commune: String(data.commune || ''),
        deliveryType: data.deliveryType === 'stop_desk' ? 'stop_desk' : 'home',
        shippingAddress: String(data.shippingAddress || ''),
        paymentMethod: 'cod',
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
