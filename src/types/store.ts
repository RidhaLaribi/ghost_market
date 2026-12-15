export type SurfaceMode = 'chalk' | 'paper' | 'slate' | 'charcoal';
export type HeadingFont =
  | 'Plus Jakarta Sans'
  | 'Playfair Display'
  | 'Oswald'
  | 'Bricolage Grotesque';
export type BorderRadius = 'sharp' | 'subtle' | 'soft';
export type CardAspect = '4:3' | '3:4' | '1:1';
export type SectionType = 'hero' | 'catalog' | 'craft' | 'banner' | 'pillars';
export type SectionLayout = 'split' | 'centered' | 'reverse';
export type OrderStatus = 'Pending' | 'Preparing' | 'Shipped' | 'Delivered';
export type PaymentMethod = 'cod';
export type DeliveryType = 'home' | 'stop_desk';
export type AppLanguage = 'dz' | 'en' | 'ar';

export interface StoreSectionTranslation {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  secondaryTitle?: string;
  secondaryBody?: string;
  items?: Array<{
    title: string;
    detail: string;
  }>;
}

export interface StoreConfigTranslation {
  promoText?: string;
  footerNote?: string;
}

export interface ProductTranslation {
  title?: string;
  badge?: string;
  fit?: string;
  description?: string;
}

export interface StoreSection {
  id: string;
  type: SectionType;
  enabled: boolean;
  label: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  layout: SectionLayout;
  secondaryTitle?: string;
  secondaryBody?: string;
  items?: Array<{
    title: string;
    detail: string;
  }>;
  translations?: Partial<Record<AppLanguage, StoreSectionTranslation>>;
}

export interface StoreConfig {
  brandName: string;
  promoEnabled: boolean;
  promoText: string;
  accentColor: string;
  surfaceMode: SurfaceMode;
  headingFont: HeadingFont;
  borderRadius: BorderRadius;
  gridColumns: 2 | 3 | 4;
  cardAspect: CardAspect;
  footerNote: string;
  sections: StoreSection[];
  translations?: Partial<Record<AppLanguage, StoreConfigTranslation>>;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  compareAtPrice: number;
  fabricWeight: string;
  fit: string;
  description: string;
  badge: string;
  imageUrl: string;
  secondaryImageUrl: string;
  colors: ProductColor[];
  sizes: string[];
  stock: number;
  featured: boolean;
  sortOrder: number;
  translations?: Partial<Record<AppLanguage, ProductTranslation>>;
}

export interface CartItem {
  key: string;
  productId: string;
  title: string;
  price: number;
  imageUrl: string;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  colorName: string;
  size: string;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  wilayaCode: string;
  wilayaName: string;
  commune: string;
  deliveryType: DeliveryType;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  createdAtIso: string;
  source: 'cloud' | 'local';
}

export interface OrderStatusRecord {
  orderCode: string;
  status: OrderStatus;
  itemCount: number;
  total: number;
  updatedAtIso: string;
}

export interface AdminAccessEntry {
  id: string;
  email: string;
  addedByEmail?: string;
  addedAtIso: string;
  kind: 'owner' | 'email' | 'uid';
}
