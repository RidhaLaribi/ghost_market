import {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SectionType,
  StoreConfig,
  StoreSection,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 120;
export const STANDARD_SHIPPING_FEE = 12;

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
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

export function calculateCartTotals(cart: CartItem[]): {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  freeShippingRemaining: number;
} {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2),
  );
  const shippingCost =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number((subtotal + shippingCost).toFixed(2));
  const freeShippingRemaining = Math.max(0, Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)));
  return {
    itemCount,
    subtotal,
    shippingCost,
    total,
    freeShippingRemaining,
  };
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
    title: 'Why Koto Tees',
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
  customerEmail: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
}

export function validateCheckoutInput(input: CheckoutInput): string | null {
  if (input.customerName.trim().length < 2) return 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())) {
    return 'Enter a valid email address.';
  }
  if (input.shippingAddress.trim().length < 4) return 'Enter your street address.';
  if (input.city.trim().length < 2) return 'Enter your city.';
  if (input.postalCode.trim().length < 2) return 'Enter your postal code.';
  return null;
}

export function generateOrderCode(): string {
  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  return `KT-${randomDigits}`;
}

export function sanitizeProductForSave(product: Product): Product {
  return {
    id: product.id.replace(/[^a-zA-Z0-9_-]/g, '') || `tee-${Date.now()}`,
    title: product.title.trim().slice(0, 90) || 'Untitled T-Shirt',
    category: product.category.trim().slice(0, 40) || 'Heavyweight',
    price: Math.max(0, Math.min(10000, Number(product.price) || 0)),
    compareAtPrice: Math.max(0, Math.min(10000, Number(product.compareAtPrice) || 0)),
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
}

export function sanitizeConfigForSave(config: StoreConfig): StoreConfig {
  return {
    ...config,
    brandName: config.brandName.trim().slice(0, 60) || 'Koto Apparel',
    promoText: config.promoText.trim().slice(0, 140),
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(config.accentColor) ? config.accentColor : '#1D4ED8',
    footerNote: config.footerNote.trim().slice(0, 180),
    sections: config.sections.slice(0, 10),
  };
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
  const totals = calculateCartTotals(cart);
  const nowIso = new Date().toISOString();
  const orderCode = generateOrderCode();
  return {
    id: `${orderCode.toLowerCase()}-${Date.now().toString(36)}`,
    orderCode,
    customerUid,
    customerName: input.customerName.trim().slice(0, 100),
    customerEmail: input.customerEmail.trim().slice(0, 120),
    shippingAddress: input.shippingAddress.trim().slice(0, 200),
    city: input.city.trim().slice(0, 80),
    postalCode: input.postalCode.trim().slice(0, 24),
    paymentMethod: input.paymentMethod,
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
