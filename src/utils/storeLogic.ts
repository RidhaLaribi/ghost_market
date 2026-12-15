import { ALGERIA_WILAYAS, getWilayaByCode } from '../data/algeriaLocations';
import { getUiStrings } from '../i18n/translations';
import {
  AppLanguage,
  CartItem,
  DeliveryType,
  Order,
  OrderStatus,
  Product,
  SectionType,
  StoreConfig,
  StoreSection,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 15000;
export const STANDARD_SHIPPING_FEE = 600;

export function formatCurrency(amount: number, lang: AppLanguage = 'en'): string {
  const num = Math.round(amount).toLocaleString('en-US');
  return lang === 'en' ? `${num} DA` : `${num} دج`;
}

export function buildCartKey(productId: string, colorName: string, size: string): string {
  return `${productId}__${colorName.trim().toLowerCase()}__${size.trim().toUpperCase()}`;
}

export function addToCart(
  cart: CartItem[],
  product: Product,
  colorName: string,
  colorHex: string,
  size: string,
  quantity = 1,
): CartItem[] {
  const safeQty = Math.max(1, Math.min(20, Math.floor(quantity)));
  const key = buildCartKey(product.id, colorName, size);
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    return cart.map((item) =>
      item.key === key
        ? { ...item, quantity: Math.min(20, item.quantity + safeQty) }
        : item,
    );
  }
  return [
    ...cart,
    {
      key,
      productId: product.id,
      title: product.title,
      price: product.price,
      imageUrl: product.imageUrl,
      colorName,
      colorHex,
      size,
      quantity: safeQty,
    },
  ];
}

export function updateCartQuantity(cart: CartItem[], key: string, delta: number): CartItem[] {
  return cart
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item,
    )
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(cart: CartItem[], key: string): CartItem[] {
  return cart.filter((item) => item.key !== key);
}

export function calculateCheckoutTotals(
  cart: CartItem[],
  wilayaCode = '16',
  deliveryType: DeliveryType = 'home',
): {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  freeShippingRemaining: number;
} {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Math.round(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const wilaya = getWilayaByCode(wilayaCode);
  const baseShipping =
    deliveryType === 'stop_desk' ? wilaya.stopDeskFee : wilaya.homeFee;
  const shippingCost =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : baseShipping;
  const total = subtotal + shippingCost;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  return {
    itemCount,
    subtotal,
    shippingCost,
    total,
    freeShippingRemaining,
  };
}

export function calculateCartTotals(cart: CartItem[]): {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  freeShippingRemaining: number;
} {
  return calculateCheckoutTotals(cart, '16', 'home');
}

export type SortOption = 'featured' | 'price_asc' | 'price_desc';

export function filterAndSortProducts(
  products: Product[],
  category: string,
  searchQuery: string,
  sort: SortOption,
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const normalizedCategory = category.trim().toLowerCase();

  const filtered = products.filter((p) => {
    const matchesCat =
      !normalizedCategory ||
      normalizedCategory === 'all' ||
      p.category.toLowerCase() === normalizedCategory;
    if (!matchesCat) return false;
    if (!normalizedQuery) return true;
    return (
      p.title.toLowerCase().includes(normalizedQuery) ||
      p.category.toLowerCase().includes(normalizedQuery) ||
      p.description.toLowerCase().includes(normalizedQuery) ||
      p.fabricWeight.toLowerCase().includes(normalizedQuery)
    );
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'price_asc') return a.price - b.price;
    if (sort === 'price_desc') return b.price - a.price;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });
}

export function moveSection(
  sections: StoreSection[],
  sectionId: string,
  direction: 'up' | 'down',
): StoreSection[] {
  const idx = sections.findIndex((s) => s.id === sectionId);
  if (idx === -1) return sections;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= sections.length) return sections;
  const copy = [...sections];
  const [moved] = copy.splice(idx, 1);
  copy.splice(targetIdx, 0, moved);
  return copy;
}

export function toggleSectionVisibility(
  sections: StoreSection[],
  sectionId: string,
): StoreSection[] {
  return sections.map((s) => (s.id === sectionId ? { ...s, enabled: !s.enabled } : s));
}

export function createCustomSection(type: SectionType, index: number): StoreSection {
  const id = `sec-${type}-${Date.now().toString(36)}-${index}`;
  if (type === 'banner') {
    return {
      id,
      type: 'banner',
      enabled: true,
      label: 'Campaign Banner',
      title: 'Limited Studio Drop — Restocked Weekly',
      subtitle: 'Cut and sewn in small runs with zero overproduction.',
      ctaLabel: 'Browse Tees',
      imageUrl: '/src/assets/images/tee_cobalt_graphic_1797211226589.jpg',
      layout: 'split',
    };
  }
  if (type === 'craft') {
    return {
      id,
      type: 'craft',
      enabled: true,
      label: 'Atelier Story',
      title: 'Designed for longevity.',
      subtitle: 'Heavyweight combed yarns spun for decades of wear.',
      ctaLabel: 'View Collection',
      imageUrl: '/src/assets/images/craft_atelier_cotton_1797211226953.jpg',
      layout: 'reverse',
      secondaryTitle: 'Organic Sourcing',
      secondaryBody: '100% GOTS-certified yarn',
    };
  }
  return {
    id,
    type: 'pillars',
    enabled: true,
    label: 'Feature Pillars',
    title: 'Why Ghosts Style Tees',
    subtitle: 'Three standards that define our fit and fabric.',
    ctaLabel: 'Shop Now',
    imageUrl: '/src/assets/images/tee_heavyweight_chalk_1797211226955.jpg',
    layout: 'centered',
    items: [
      { title: 'Structured Collar', detail: 'Thick double-needle 28mm rib.' },
      { title: 'Combed Cotton', detail: 'Long-staple fibers prevent pilling.' },
      { title: 'Fair Pricing', detail: 'Direct from atelier to wearer.' },
    ],
  };
}

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  wilayaCode: string;
  commune: string;
  deliveryType: DeliveryType;
  streetAddress: string;
  stopDeskOffice: string;
}

export function validateAlgerianPhone(rawPhone: string): {
  valid: boolean;
  normalized: string;
} {
  const digits = rawPhone.replace(/[\s\-().+]/g, '');
  let localDigits = digits;
  if (localDigits.startsWith('00213')) {
    localDigits = localDigits.slice(5);
  } else if (localDigits.startsWith('213')) {
    localDigits = localDigits.slice(3);
  }
  if (localDigits.startsWith('0') && localDigits.length === 10) {
    localDigits = localDigits.slice(1);
  }
  if (!/^[567]\d{8}$/.test(localDigits)) {
    return { valid: false, normalized: rawPhone.trim() };
  }
  return {
    valid: true,
    normalized: `+213 ${localDigits.slice(0, 3)} ${localDigits.slice(3, 5)} ${localDigits.slice(5, 7)} ${localDigits.slice(7, 9)}`,
  };
}

export function validateCheckoutInput(
  input: CheckoutInput,
  lang: AppLanguage = 'en',
): string | null {
  const t = getUiStrings(lang);
  if (input.customerName.trim().length < 2) return t.errEnterFullName;
  if (!validateAlgerianPhone(input.customerPhone).valid) {
    return t.errValidPhone;
  }
  const wilayaExists = ALGERIA_WILAYAS.some((w) => w.code === input.wilayaCode);
  if (!wilayaExists) return t.errSelectWilaya;
  if (input.commune.trim().length < 2) return t.errSelectCommune;
  if (input.deliveryType === 'home') {
    if (input.streetAddress.trim().length < 4) {
      return t.errEnterAddress;
    }
  } else if (input.stopDeskOffice.trim().length < 3) {
    return t.errSelectStopDesk;
  }
  return null;
}

export function generateOrderCode(): string {
  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  return `KT-${randomDigits}`;
}

const VALID_LANGS: AppLanguage[] = ['dz', 'ar', 'en'];

function sanitizeProductTranslations(
  raw: Product['translations'],
): Product['translations'] | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const result: NonNullable<Product['translations']> = {};
  for (const lang of VALID_LANGS) {
    const entry = raw[lang];
    if (!entry || typeof entry !== 'object') continue;
    const cleanEntry: Record<string, string> = {};
    if (typeof entry.title === 'string' && entry.title.trim()) {
      cleanEntry.title = entry.title.trim().slice(0, 90);
    }
    if (typeof entry.badge === 'string') {
      cleanEntry.badge = entry.badge.trim().slice(0, 30);
    }
    if (typeof entry.fit === 'string' && entry.fit.trim()) {
      cleanEntry.fit = entry.fit.trim().slice(0, 40);
    }
    if (typeof entry.description === 'string' && entry.description.trim()) {
      cleanEntry.description = entry.description.trim().slice(0, 800);
    }
    if (Object.keys(cleanEntry).length > 0) {
      result[lang] = cleanEntry;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function sanitizeSectionTranslations(
  raw: StoreSection['translations'],
): StoreSection['translations'] | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const result: NonNullable<StoreSection['translations']> = {};
  for (const lang of VALID_LANGS) {
    const entry = raw[lang];
    if (!entry || typeof entry !== 'object') continue;
    const cleanEntry: NonNullable<StoreSection['translations']>[AppLanguage] = {};
    if (typeof entry.title === 'string' && entry.title.trim()) {
      cleanEntry.title = entry.title.trim().slice(0, 140);
    }
    if (typeof entry.subtitle === 'string') {
      cleanEntry.subtitle = entry.subtitle.trim().slice(0, 400);
    }
    if (typeof entry.ctaLabel === 'string') {
      cleanEntry.ctaLabel = entry.ctaLabel.trim().slice(0, 50);
    }
    if (typeof entry.secondaryTitle === 'string') {
      cleanEntry.secondaryTitle = entry.secondaryTitle.trim().slice(0, 80);
    }
    if (typeof entry.secondaryBody === 'string') {
      cleanEntry.secondaryBody = entry.secondaryBody.trim().slice(0, 140);
    }
    if (Array.isArray(entry.items)) {
      cleanEntry.items = entry.items.slice(0, 10).map((it) => ({
        title: String(it?.title ?? '').trim().slice(0, 80),
        detail: String(it?.detail ?? '').trim().slice(0, 240),
      }));
    }
    if (Object.keys(cleanEntry).length > 0) {
      result[lang] = cleanEntry;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function sanitizeConfigTranslations(
  raw: StoreConfig['translations'],
): StoreConfig['translations'] | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const result: NonNullable<StoreConfig['translations']> = {};
  for (const lang of VALID_LANGS) {
    const entry = raw[lang];
    if (!entry || typeof entry !== 'object') continue;
    const cleanEntry: NonNullable<StoreConfig['translations']>[AppLanguage] = {};
    if (typeof entry.promoText === 'string') {
      cleanEntry.promoText = entry.promoText.trim().slice(0, 140);
    }
    if (typeof entry.footerNote === 'string') {
      cleanEntry.footerNote = entry.footerNote.trim().slice(0, 180);
    }
    if (Object.keys(cleanEntry).length > 0) {
      result[lang] = cleanEntry;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export function sanitizeProductForSave(product: Product): Product {
  const cleanTranslations = sanitizeProductTranslations(product.translations);
  const sanitized: Product = {
    id: product.id.replace(/[^a-zA-Z0-9_-]/g, '') || `tee-${Date.now()}`,
    title: product.title.trim().slice(0, 90) || 'Untitled T-Shirt',
    category: product.category.trim().slice(0, 40) || 'Heavyweight',
    price: Math.max(0, Math.min(1000000, Number(product.price) || 0)),
    compareAtPrice: Math.max(0, Math.min(1000000, Number(product.compareAtPrice) || 0)),
    fabricWeight: product.fabricWeight.trim().slice(0, 40) || '280 GSM',
    fit: product.fit.trim().slice(0, 40) || 'Relaxed Fit',
    description: product.description.trim().slice(0, 800) || 'Heavyweight organic cotton T-shirt.',
    badge: product.badge.trim().slice(0, 30),
    imageUrl: product.imageUrl.trim().slice(0, 250000) || '/src/assets/images/tee_heavyweight_chalk_1797211226955.jpg',
    secondaryImageUrl: product.secondaryImageUrl.trim().slice(0, 250000),
    colors:
      product.colors.length > 0
        ? product.colors.slice(0, 8).map((c) => ({
            name: c.name.trim().slice(0, 30) || 'Default',
            hex: /^#[0-9A-Fa-f]{6}$/.test(c.hex) ? c.hex : '#1E1F22',
          }))
        : [{ name: 'Chalk White', hex: '#F3F2EE' }],
    sizes: product.sizes.length > 0 ? product.sizes.slice(0, 8) : ['M', 'L'],
    stock: Math.max(0, Math.min(100000, Math.floor(Number(product.stock) || 0))),
    featured: Boolean(product.featured),
    sortOrder: Math.max(0, Math.min(1000, Math.floor(Number(product.sortOrder) || 0))),
  };
  if (cleanTranslations) {
    sanitized.translations = cleanTranslations;
  }
  return sanitized;
}

export function sanitizeConfigForSave(config: StoreConfig): StoreConfig {
  const cleanTranslations = sanitizeConfigTranslations(config.translations);
  const sanitizedSections: StoreSection[] = config.sections.slice(0, 10).map((sec) => {
    const cleanSecTr = sanitizeSectionTranslations(sec.translations);
    const cleanSec: StoreSection = {
      id: String(sec.id || `sec-${Date.now()}`).slice(0, 80),
      type: sec.type,
      enabled: Boolean(sec.enabled),
      label: String(sec.label ?? '').slice(0, 80),
      title: String(sec.title ?? '').slice(0, 140),
      subtitle: String(sec.subtitle ?? '').slice(0, 400),
      ctaLabel: String(sec.ctaLabel ?? '').slice(0, 50),
      imageUrl: String(sec.imageUrl ?? '').slice(0, 250000),
      layout: sec.layout,
    };
    if (typeof sec.secondaryTitle === 'string') {
      cleanSec.secondaryTitle = sec.secondaryTitle.slice(0, 80);
    }
    if (typeof sec.secondaryBody === 'string') {
      cleanSec.secondaryBody = sec.secondaryBody.slice(0, 140);
    }
    if (Array.isArray(sec.items)) {
      cleanSec.items = sec.items.slice(0, 10).map((it) => ({
        title: String(it?.title ?? '').slice(0, 80),
        detail: String(it?.detail ?? '').slice(0, 240),
      }));
    }
    if (cleanSecTr) {
      cleanSec.translations = cleanSecTr;
    }
    return cleanSec;
  });

  const sanitized: StoreConfig = {
    brandName: config.brandName.trim().slice(0, 60) || 'Ghosts Style',
    promoEnabled: Boolean(config.promoEnabled),
    promoText: config.promoText.trim().slice(0, 140),
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(config.accentColor) ? config.accentColor : '#2563EB',
    surfaceMode: config.surfaceMode,
    headingFont: config.headingFont,
    borderRadius: config.borderRadius,
    gridColumns: config.gridColumns,
    cardAspect: config.cardAspect,
    footerNote: config.footerNote.trim().slice(0, 180),
    sections: sanitizedSections,
  };
  if (cleanTranslations) {
    sanitized.translations = cleanTranslations;
  }
  return sanitized;
}

export function canAdvanceOrderStatus(status: OrderStatus): boolean {
  return ['Pending', 'Preparing', 'Shipped', 'Delivered'].includes(status);
}

export function buildOrderRecord(
  input: CheckoutInput,
  cart: CartItem[],
  customerUid: string,
  source: 'cloud' | 'local',
): Order {
  const wilaya = getWilayaByCode(input.wilayaCode);
  const totals = calculateCheckoutTotals(cart, wilaya.code, input.deliveryType);
  const phone = validateAlgerianPhone(input.customerPhone).normalized;
  const nowIso = new Date().toISOString();
  const orderCode = generateOrderCode();
  const resolvedAddress =
    input.deliveryType === 'stop_desk'
      ? input.stopDeskOffice.trim().slice(0, 200)
      : input.streetAddress.trim().slice(0, 200);

  return {
    id: `${orderCode.toLowerCase()}-${Date.now().toString(36)}`,
    orderCode,
    customerUid,
    customerName: input.customerName.trim().slice(0, 100),
    customerPhone: phone.slice(0, 24),
    wilayaCode: wilaya.code,
    wilayaName: wilaya.name,
    commune: input.commune.trim().slice(0, 80),
    deliveryType: input.deliveryType,
    shippingAddress: resolvedAddress,
    paymentMethod: 'cod',
    items: cart.map((item) => ({
      productId: item.productId,
      title: item.title,
      price: item.price,
      colorName: item.colorName,
      size: item.size,
      quantity: item.quantity,
      imageUrl: item.imageUrl,
    })),
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    total: totals.total,
    status: 'Pending',
    createdAtIso: nowIso,
    source,
  };
}

export function normalizeAdminEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function validateAdminEmailInput(
  rawEmail: string,
  ownerEmail: string,
  existingEmails: string[],
): string | null {
  const email = normalizeAdminEmail(rawEmail);
  if (email.length < 3 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Enter a valid Google email address.';
  }
  if (email === normalizeAdminEmail(ownerEmail)) {
    return 'This account is already the primary store owner.';
  }
  if (existingEmails.some((item) => normalizeAdminEmail(item) === email)) {
    return 'This email already has administrator access.';
  }
  return null;
}
