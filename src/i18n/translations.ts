import { DEFAULT_PRODUCTS, DEFAULT_STORE_CONFIG } from '../data/defaultStore';
import {
  AppLanguage,
  OrderStatus,
  Product,
  StoreConfig,
  StoreSection,
} from '../types/store';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  shortLabel: string;
  dir: 'rtl' | 'ltr';
  htmlLang: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'dz', label: 'الدارجة', shortLabel: 'الدارجة', dir: 'rtl', htmlLang: 'ar-DZ' },
  { code: 'ar', label: 'العربية', shortLabel: 'العربية', dir: 'rtl', htmlLang: 'ar' },
  { code: 'en', label: 'English', shortLabel: 'EN', dir: 'ltr', htmlLang: 'en' },
];

export const DEFAULT_LANGUAGE: AppLanguage = 'dz';

export function isRtlLanguage(lang: AppLanguage): boolean {
  return lang === 'dz' || lang === 'ar';
}

export function getLanguageMeta(lang: AppLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((item) => item.code === lang) || LANGUAGE_OPTIONS[0];
}

export interface UiStrings {
  pageTagline: string;
  dismissAnnouncement: string;
  languageLabel: string;
  shopTees: string;
  craft: string;
  trackOrder: string;
  adminStudio: string;
  adminLink: string;
  bagLabel: (count: number) => string;
  openBagAria: (count: number) => string;
  switchToLight: string;
  switchToDark: string;
  openMenuAria: string;
  closeMenuAria: string;
  searchPlaceholder: string;
  searchAria: string;
  sortAria: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  categoriesAria: string;
  emptyFilterTitle: string;
  resetFilters: string;
  addToBag: string;
  addedToBag: string;
  availableColorsAria: string;
  inspectProductAria: (title: string) => string;
  addProductAria: (title: string) => string;
  closeProductModalAria: string;
  primaryAngleAria: string;
  alternateAngleAria: string;
  inStock: (count: number) => string;
  soldOut: string;
  colorLabel: string;
  sizeLabel: string;
  decreaseQtyAria: string;
  increaseQtyAria: string;
  yourBag: (count: number) => string;
  checkoutDetails: string;
  orderConfirmed: string;
  closeBagAria: string;
  emptyBagTitle: string;
  emptyBagSubtitle: string;
  freeShippingRemaining: (formattedAmount: string) => string;
  freeShippingUnlocked: string;
  sizePrefix: string;
  removeItemAria: (title: string) => string;
  decreaseItemAria: (title: string) => string;
  increaseItemAria: (title: string) => string;
  subtotal: string;
  shipping: string;
  homeShort: string;
  stopDeskShort: string;
  free: string;
  total: string;
  proceedToCheckout: string;
  back: string;
  confirmOrder: (formattedTotal: string) => string;
  confirmingOrder: string;
  fullName: string;
  fullNamePlaceholder: string;
  phoneNumber: string;
  phoneCallHint: string;
  wilaya: string;
  commune: string;
  deliveryType: string;
  homeDelivery: string;
  stopDesk: string;
  saveTag: string;
  streetAddress: string;
  streetAddressPlaceholder: string;
  stopDeskOffice: (wilayaName: string) => string;
  paymentMethod: string;
  cashOnDelivery: string;
  codNote: string;
  unableToPlaceOrder: string;
  orderConfirmedHeading: (code: string) => string;
  thankYouCallMessage: (name: string, phone: string) => string;
  orderCode: string;
  location: string;
  destination: string;
  payment: string;
  totalToPay: string;
  trackOrderStatusBtn: string;
  continueShoppingBtn: string;
  trackOrderDialogAria: string;
  trackOrderTitle: string;
  closeTrackerAria: string;
  orderCodePlaceholder: string;
  orderCodeAria: string;
  trackBtn: string;
  checkingBtn: string;
  recentOrders: string;
  itemsCount: (count: number) => string;
  noOrderFound: string;
  adminAccessTitle: string;
  checkingAdminSession: string;
  signedInNonAdmin: (email: string) => string;
  signInAdminPrompt: (brandName: string) => string;
  signInWithGoogle: string;
  signOutSwitch: string;
  backToStorefront: string;
  errEnterFullName: string;
  errValidPhone: string;
  errSelectWilaya: string;
  errSelectCommune: string;
  errEnterAddress: string;
  errSelectStopDesk: string;
}

const DZ_STRINGS: UiStrings = {
  pageTagline: 'هادي هي غوستس ستايل !',
  dismissAnnouncement: 'إغلاق الإعلان',
  languageLabel: 'تبديل اللغة',
  shopTees: 'التريكوات',
  craft: 'الجودة تاعنا',
  trackOrder: 'تبّع الكوموند',
  adminStudio: 'لوحة الآدمين',
  adminLink: 'الآدمين',
  bagLabel: (count) => `السلة (${count})`,
  openBagAria: (count) => `حل السلة، ${count} قطع`,
  switchToLight: 'بدّل للوضع الفاتح',
  switchToDark: 'بدّل للوضع المظلم',
  openMenuAria: 'حل القائمة',
  closeMenuAria: 'أغلق القائمة',
  searchPlaceholder: 'قلّب على تريكو ولا GSM...',
  searchAria: 'البحث في التريكوات',
  sortAria: 'ترتيب التريكوات',
  sortFeatured: 'المخيرين',
  sortPriceAsc: 'السومة: م الرخيص للغالي',
  sortPriceDesc: 'السومة: م الغالي للرخيص',
  categoriesAria: 'تصنيفات التريكوات',
  emptyFilterTitle: 'ما لقينا حتى تريكو بهاد البحث.',
  resetFilters: 'عاود الفيلتر',
  addToBag: 'زيد للسلة',
  addedToBag: 'تزاد للسلة',
  availableColorsAria: 'الألوان المتوفرة',
  inspectProductAria: (title) => `شوف تفاصيل ${title}`,
  addProductAria: (title) => `زيد ${title} للسلة`,
  closeProductModalAria: 'أغلق تفاصيل المنتج',
  primaryAngleAria: 'الصورة الرئيسية',
  alternateAngleAria: 'الصورة الثانية',
  inStock: (count) => `كاين ${count} حبات`,
  soldOut: 'خلصت السلعة',
  colorLabel: 'اللون',
  sizeLabel: 'الطاي (المقاس)',
  decreaseQtyAria: 'نقص الكمية',
  increaseQtyAria: 'زيد الكمية',
  yourBag: (count) => `السلة تاعك (${count})`,
  checkoutDetails: 'معلومات الكوموند',
  orderConfirmed: 'تأكدت الكوموند',
  closeBagAria: 'أغلق السلة',
  emptyBagTitle: 'السلة تاعك راهي فارغة.',
  emptyBagSubtitle: 'شوف تريكواتنا الثقيلة 280 GSM و خيّر الطاي و اللون اللي يعجبك.',
  freeShippingRemaining: (amt) => `زيد ${amt} برك باش تدي توصيل باطل`,
  freeShippingUnlocked: 'رابح توصيل باطل على هاد الكوموند!',
  sizePrefix: 'طاي',
  removeItemAria: (title) => `نحّي ${title}`,
  decreaseItemAria: (title) => `نقص كمية ${title}`,
  increaseItemAria: (title) => `زيد كمية ${title}`,
  subtotal: 'مجموع السلعة',
  shipping: 'التوصيل',
  homeShort: 'لدارك',
  stopDeskShort: 'ستوب ديسك',
  free: 'باطل',
  total: 'الطوطال',
  proceedToCheckout: 'كمّل الكوموند',
  back: 'رجوع',
  confirmOrder: (total) => `كونفيرمي الكوموند · ${total}`,
  confirmingOrder: 'رانا نكونفيرمو...',
  fullName: 'الاسم واللقب',
  fullNamePlaceholder: 'محمد أمين / Mohamed Amine',
  phoneNumber: 'نوميرو التليفون',
  phoneCallHint: '(لازم باش يعيطلك الليفرور)',
  wilaya: 'الولاية',
  commune: 'البلدية',
  deliveryType: 'نوع التوصيل',
  homeDelivery: 'توصيل لباب الدار',
  stopDesk: 'ستوب ديسك',
  saveTag: 'أرخص',
  streetAddress: 'العنوان / الحي',
  streetAddressPlaceholder: 'حي 1200 مسكن، عمارة ب...',
  stopDeskOffice: (w) => `مكتب الستوب ديسك (${w})`,
  paymentMethod: 'طريقة الخلاص',
  cashOnDelivery: 'الخلاص عند الاستلام',
  codNote: 'خلّص كاش كي توصلك الكوموند ليدك',
  unableToPlaceOrder: 'ما قدرناش نسجلو الكوموند، عاود سيّي.',
  orderConfirmedHeading: (code) => `الكوموند ${code} تأكدت`,
  thankYouCallMessage: (name, phone) =>
    `يعطيك الصحة يا ${name}. ليكيب تاعنا راح تعيطلك على ${phone} باش تكونفيرمي التوصيل.`,
  orderCode: 'كود الكوموند',
  location: 'البلاصة',
  destination: 'العنوان / المكتب',
  payment: 'الخلاص',
  totalToPay: 'المبلغ للخلاص',
  trackOrderStatusBtn: 'تبّع الكوموند تاعك',
  continueShoppingBtn: 'كمّل التسوّق',
  trackOrderDialogAria: 'تبّع الكوموند',
  trackOrderTitle: 'تبّع الكوموند تاعك',
  closeTrackerAria: 'أغلق متابعة الكوموند',
  orderCodePlaceholder: 'دير كود الكوموند (مثلا KT-48210)',
  orderCodeAria: 'كود الكوموند',
  trackBtn: 'قلّب',
  checkingBtn: 'رانا نشوفو...',
  recentOrders: 'الكوموندات اللخرين',
  itemsCount: (c) => (c === 1 ? 'قطعة وحدة' : `${c} قطع`),
  noOrderFound: 'ما لقيناش كوموند بهاد الكود. تأكد م الكود تاعك KT-XXXXX.',
  adminAccessTitle: 'دخول لوحة الآدمين',
  checkingAdminSession: 'رانا نتأكدو من الحساب...',
  signedInNonAdmin: (email) =>
    `راكم داخلين بـ ${email}. غير حسابات الآدمين يقدرو يبدلو السيت و يشوفو الكوموندات.`,
  signInAdminPrompt: (brand) =>
    `ادخل بحساب قوقل تاع الآدمين باش تعدّل تصاور ${brand}، المنتجات و الكوموندات.`,
  signInWithGoogle: 'ادخل بحساب قوقل',
  signOutSwitch: 'اخرج و بدّل الحساب',
  backToStorefront: 'رجوع للمتجر',
  errEnterFullName: 'اكتب الاسم واللقب تاعك.',
  errValidPhone: 'اكتب نوميرو تليفون جزائري صحيح (مثلا 05 55 12 34 56).',
  errSelectWilaya: 'خيّر الولاية تاعك.',
  errSelectCommune: 'خيّر البلدية تاعك.',
  errEnterAddress: 'اكتب العنوان ولا الحي تاعك.',
  errSelectStopDesk: 'خيّر مكتب الستوب ديسك.',
};

const AR_STRINGS: UiStrings = {
  pageTagline: 'هذا هو أسلوب غوستس ستايل!',
  dismissAnnouncement: 'إغلاق الإعلان',
  languageLabel: 'تغيير اللغة',
  shopTees: 'تصفح القمصان',
  craft: 'الجودة والصناعة',
  trackOrder: 'تتبع الطلب',
  adminStudio: 'لوحة الإدارة',
  adminLink: 'الإدارة',
  bagLabel: (count) => `الحقيبة (${count})`,
  openBagAria: (count) => `فتح حقيبة التسوق، ${count} عناصر`,
  switchToLight: 'التبديل للوضع الفاتح',
  switchToDark: 'التبديل للوضع الداكن',
  openMenuAria: 'فتح القائمة',
  closeMenuAria: 'إغلاق القائمة',
  searchPlaceholder: 'ابحث عن قميص أو وزن القماش...',
  searchAria: 'البحث عن القمصان',
  sortAria: 'ترتيب القمصان',
  sortFeatured: 'المميزة',
  sortPriceAsc: 'السعر: من الأقل للأعلى',
  sortPriceDesc: 'السعر: من الأعلى للأقل',
  categoriesAria: 'تصنيفات القمصان',
  emptyFilterTitle: 'لا توجد قمصان مطابقة لهذا البحث.',
  resetFilters: 'إعادة ضبط الفلاتر',
  addToBag: 'أضف للحقيبة',
  addedToBag: 'تمت الإضافة',
  availableColorsAria: 'الألوان المتوفرة',
  inspectProductAria: (title) => `عرض تفاصيل ${title}`,
  addProductAria: (title) => `إضافة ${title} إلى الحقيبة`,
  closeProductModalAria: 'إغلاق تفاصيل المنتج',
  primaryAngleAria: 'الزاوية الرئيسية',
  alternateAngleAria: 'الزاوية البديلة',
  inStock: (count) => `متوفر (${count} قطعة)`,
  soldOut: 'نفذت الكمية',
  colorLabel: 'اللون',
  sizeLabel: 'المقاس',
  decreaseQtyAria: 'إنقاص الكمية',
  increaseQtyAria: 'زيادة الكمية',
  yourBag: (count) => `حقيبتك (${count})`,
  checkoutDetails: 'تفاصيل الطلب',
  orderConfirmed: 'تم تأكيد الطلب',
  closeBagAria: 'إغلاق الحقيبة',
  emptyBagTitle: 'حقيبة التسوق فارغة.',
  emptyBagSubtitle: 'استكشف قمصاننا القطنية الثقيلة 280 GSM واختر المقاس واللون المناسبين.',
  freeShippingRemaining: (amt) => `أضف ${amt} للحصول على شحن مجاني`,
  freeShippingUnlocked: 'لقد حصلت على شحن سريع مجاني',
  sizePrefix: 'المقاس',
  removeItemAria: (title) => `حذف ${title}`,
  decreaseItemAria: (title) => `إنقاص كمية ${title}`,
  increaseItemAria: (title) => `زيادة كمية ${title}`,
  subtotal: 'المجموع الفرعي',
  shipping: 'الشحن',
  homeShort: 'للمنزل',
  stopDeskShort: 'مكتب التوصيل',
  free: 'مجاني',
  total: 'المجموع الكلي',
  proceedToCheckout: 'إتمام الطلب',
  back: 'رجوع',
  confirmOrder: (total) => `تأكيد الطلب · ${total}`,
  confirmingOrder: 'جاري تأكيد الطلب...',
  fullName: 'الاسم الكامل',
  fullNamePlaceholder: 'محمد أمين / Mohamed Amine',
  phoneNumber: 'رقم الهاتف',
  phoneCallHint: '(مطلوب لتأكيد التوصيل)',
  wilaya: 'الولاية',
  commune: 'البلدية',
  deliveryType: 'نوع التوصيل',
  homeDelivery: 'التوصيل للمنزل',
  stopDesk: 'استلام من المكتب',
  saveTag: 'توفير',
  streetAddress: 'العنوان / الحي',
  streetAddressPlaceholder: 'حي 1200 مسكن، عمارة ب...',
  stopDeskOffice: (w) => `مكتب التوصيل السريع (${w})`,
  paymentMethod: 'طريقة الدفع',
  cashOnDelivery: 'الدفع عند الاستلام',
  codNote: 'ادفع نقداً عند استلام الطرد الخاص بك',
  unableToPlaceOrder: 'تعذر إرسال الطلب، يرجى المحاولة مرة أخرى.',
  orderConfirmedHeading: (code) => `تم تأكيد الطلب ${code}`,
  thankYouCallMessage: (name, phone) =>
    `شكراً لك يا ${name}. سيتصل بك فريقنا على الرقم ${phone} لتأكيد التوصيل.`,
  orderCode: 'رمز الطلب',
  location: 'الموقع',
  destination: 'الوجهة',
  payment: 'الدفع',
  totalToPay: 'المبلغ المطلوب',
  trackOrderStatusBtn: 'تتبع حالة الطلب',
  continueShoppingBtn: 'مواصلة التسوق',
  trackOrderDialogAria: 'تتبع الطلب',
  trackOrderTitle: 'تتبع طلبك',
  closeTrackerAria: 'إغلاق متتبع الطلب',
  orderCodePlaceholder: 'أدخل رمز الطلب (مثال: KT-48210)',
  orderCodeAria: 'رمز الطلب',
  trackBtn: 'تتبع',
  checkingBtn: 'جاري البحث...',
  recentOrders: 'الطلبات الأخيرة',
  itemsCount: (c) => (c === 1 ? 'قطعة واحدة' : `${c} قطع`),
  noOrderFound: 'لم يتم العثور على طلب بهذا الرمز. تحقق من إيصالك KT-XXXXX.',
  adminAccessTitle: 'دخول لوحة الإدارة',
  checkingAdminSession: 'جاري التحقق من جلسة المسؤول...',
  signedInNonAdmin: (email) =>
    `تم تسجيل الدخول بحساب ${email}. يمكن لحساب مسؤول المتجر فقط الوصول إلى المحرر والطلبات.`,
  signInAdminPrompt: (brand) =>
    `سجل الدخول بحساب Google للمسؤول لتعديل صور ${brand} والمنتجات والطلبات.`,
  signInWithGoogle: 'تسجيل الدخول عبر Google',
  signOutSwitch: 'تسجيل الخروج وتبديل الحساب',
  backToStorefront: 'العودة للمتجر',
  errEnterFullName: 'أدخل اسمك الكامل.',
  errValidPhone: 'أدخل رقم هاتف جزائري صحيح (مثال: 05 55 12 34 56).',
  errSelectWilaya: 'اختر الولاية.',
  errSelectCommune: 'اختر البلدية.',
  errEnterAddress: 'أدخل عنوان الشارع أو الحي.',
  errSelectStopDesk: 'اختر مكتب التوصيل.',
};

const EN_STRINGS: UiStrings = {
  pageTagline: 'This is ghosts style !',
  dismissAnnouncement: 'Dismiss announcement',
  languageLabel: 'Switch language',
  shopTees: 'Shop Tees',
  craft: 'Craft',
  trackOrder: 'Track Order',
  adminStudio: 'Admin Studio',
  adminLink: 'Admin',
  bagLabel: (count) => `Bag (${count})`,
  openBagAria: (count) => `Open shopping bag, ${count} items`,
  switchToLight: 'Switch to light mode',
  switchToDark: 'Switch to dark mode',
  openMenuAria: 'Open navigation menu',
  closeMenuAria: 'Close navigation menu',
  searchPlaceholder: 'Search tees or GSM...',
  searchAria: 'Search T-shirts',
  sortAria: 'Sort T-shirts',
  sortFeatured: 'Featured',
  sortPriceAsc: 'Price: Low to High',
  sortPriceDesc: 'Price: High to Low',
  categoriesAria: 'T-shirt categories',
  emptyFilterTitle: 'No T-shirts match that filter.',
  resetFilters: 'Reset Filters',
  addToBag: 'Add to Bag',
  addedToBag: 'Added to Bag',
  availableColorsAria: 'Available colors',
  inspectProductAria: (title) => `Inspect ${title}`,
  addProductAria: (title) => `Add ${title} to bag`,
  closeProductModalAria: 'Close product detail',
  primaryAngleAria: 'Primary angle',
  alternateAngleAria: 'Alternate angle',
  inStock: (count) => `${count} in stock`,
  soldOut: 'Sold out',
  colorLabel: 'Color',
  sizeLabel: 'Size',
  decreaseQtyAria: 'Decrease quantity',
  increaseQtyAria: 'Increase quantity',
  yourBag: (count) => `Your Bag (${count})`,
  checkoutDetails: 'Checkout Details',
  orderConfirmed: 'Order Confirmed',
  closeBagAria: 'Close bag drawer',
  emptyBagTitle: 'Your shopping bag is empty.',
  emptyBagSubtitle: 'Explore our heavyweight 280 GSM T-shirts and add your preferred fit and color.',
  freeShippingRemaining: (amt) => `Add ${amt} more for free express shipping`,
  freeShippingUnlocked: 'You unlocked complimentary express shipping',
  sizePrefix: 'Size',
  removeItemAria: (title) => `Remove ${title}`,
  decreaseItemAria: (title) => `Decrease quantity for ${title}`,
  increaseItemAria: (title) => `Increase quantity for ${title}`,
  subtotal: 'Subtotal',
  shipping: 'Shipping',
  homeShort: 'Home',
  stopDeskShort: 'Stop Desk',
  free: 'Free',
  total: 'Total',
  proceedToCheckout: 'Proceed to Checkout',
  back: 'Back',
  confirmOrder: (total) => `Confirm Order · ${total}`,
  confirmingOrder: 'Confirming Order...',
  fullName: 'Full Name',
  fullNamePlaceholder: 'Mohamed Amine / الاسم واللقب',
  phoneNumber: 'Phone Number',
  phoneCallHint: '(Required for delivery call)',
  wilaya: 'Wilaya',
  commune: 'Commune / Baladiya',
  deliveryType: 'Delivery Type',
  homeDelivery: 'Home Delivery',
  stopDesk: 'Stop Desk',
  saveTag: 'Save',
  streetAddress: 'Street Address / Neighborhood',
  streetAddressPlaceholder: 'Cité 1200 Logements, Bâtiment B...',
  stopDeskOffice: (w) => `Express Stop Desk Office (${w})`,
  paymentMethod: 'Payment Method',
  cashOnDelivery: 'Cash on Delivery',
  codNote: 'Pay cash when you receive your package',
  unableToPlaceOrder: 'Unable to place order.',
  orderConfirmedHeading: (code) => `Order ${code} Confirmed`,
  thankYouCallMessage: (name, phone) =>
    `Thank you, ${name}. Our team will call ${phone} to confirm delivery.`,
  orderCode: 'Order Code',
  location: 'Location',
  destination: 'Destination',
  payment: 'Payment',
  totalToPay: 'Total to Pay',
  trackOrderStatusBtn: 'Track Order Status',
  continueShoppingBtn: 'Continue Shopping',
  trackOrderDialogAria: 'Track Order',
  trackOrderTitle: 'Track Your Order',
  closeTrackerAria: 'Close order tracker',
  orderCodePlaceholder: 'Enter Order Code (e.g. KT-48210)',
  orderCodeAria: 'Order Code',
  trackBtn: 'Track',
  checkingBtn: 'Checking...',
  recentOrders: 'Recent Orders',
  itemsCount: (c) => (c === 1 ? '1 item' : `${c} items`),
  noOrderFound: 'No order found matching that code. Check your receipt for the KT-XXXXX reference.',
  adminAccessTitle: 'Admin Studio Access',
  checkingAdminSession: 'Checking administrator session...',
  signedInNonAdmin: (email) =>
    `Signed in as ${email}. Only the store administrator account can access the storefront editor and order manager.`,
  signInAdminPrompt: (brand) =>
    `Sign in with your administrator Google account to edit ${brand} images, page structure, products, and orders.`,
  signInWithGoogle: 'Sign in with Google',
  signOutSwitch: 'Sign out and switch account',
  backToStorefront: 'Back to Storefront',
  errEnterFullName: 'Enter your full name.',
  errValidPhone: 'Enter a valid Algerian phone number (e.g. 05 55 12 34 56).',
  errSelectWilaya: 'Select your Wilaya.',
  errSelectCommune: 'Select your Commune / Baladiya.',
  errEnterAddress: 'Enter your street address or neighborhood.',
  errSelectStopDesk: 'Select a Stop Desk office.',
};

const DICTIONARY: Record<AppLanguage, UiStrings> = {
  dz: DZ_STRINGS,
  ar: AR_STRINGS,
  en: EN_STRINGS,
};

export function getUiStrings(lang: AppLanguage): UiStrings {
  return DICTIONARY[lang] || DZ_STRINGS;
}

const SECTION_TRANSLATIONS: Record<
  AppLanguage,
  Record<
    string,
    {
      title: string;
      subtitle: string;
      ctaLabel: string;
      secondaryTitle?: string;
      secondaryBody?: string;
      items?: Array<{ title: string; detail: string }>;
    }
  >
> = {
  dz: {
    'sec-hero': {
      secondaryTitle: 'كوليكسيون جديدة',
      secondaryBody: 'قطن صافي 100% · ما يشربش و ما يفسدش',
      title: 'تريكو ثقيل و واقف. ستيل يشدّ بلاصتو.',
      subtitle:
        'تريكوات 280 GSM قطن ممشط مخدومين بكمية محدودة، بكول دوبل مشدود و قصة مريحة تحكم لافورم تاعها.',
      ctaLabel: 'شوف الكوليكسيون',
    },
    'sec-catalog': {
      title: 'تريكواتنا الثقيلة',
      subtitle: 'خيّر الموديل اللي يعجبك، شوف مواصفات القماش و الطاي تاعك.',
      ctaLabel: 'شوف التفاصيل',
    },
    'sec-craft': {
      secondaryTitle: 'سرّ القماش تاعنا',
      secondaryBody: 'قطن برتغالي أصلي · صبغة طبيعية ما تحولش',
      title: 'مخدوم بـ 280 غرام للمتر المربّع.',
      subtitle:
        'كل تريكو من Ghosts Style مخدوم بقطن طويل التيلة، مغسول باش ما يشربش مبعْد الغسيل، و بكول 28mm يبقا دايما مشدود.',
      ctaLabel: 'تعرّف على القماش',
    },
    'sec-pillars': {
      title: 'تفاصيل مخدومة صح',
      subtitle: 'ثلاث حاجات تضمنلك جودة التريكوات تاعنا كل نهار.',
      ctaLabel: 'المواصفات',
      items: [
        {
          title: 'قماش ثقيل 280 GSM',
          detail: 'تريكو خشين ما يشفّش و ما يتقطعش، يزيد يرطاب مع الغسيل.',
        },
        {
          title: 'كول محبوك ما يرتخاش',
          detail: 'ريبان 1x1 مقوّي يبقى دايما واقف و ما يتكمّش على الرقبة.',
        },
        {
          title: 'ما يشربش فالغسيل',
          detail: 'قماش مغسول قبل الخياطة باش الطاي اللي تديها تبقى هي هي.',
        },
      ],
    },
  },
  ar: {
    'sec-hero': {
      secondaryTitle: 'إصدار الموسم الجديد',
      secondaryBody: 'معالج ضد الانكماش · قطن برتغالي ممشط',
      title: 'ثقل هندسي. تصميم يحافظ على شكله.',
      subtitle:
        'قمصان قطنية عضوية بوزن 280 GSM بكميات محدودة، مع ياقة مزدوجة متينة وقصة عصرية متوازنة.',
      ctaLabel: 'تسوق المجموعة',
    },
    'sec-catalog': {
      title: 'القمصان الأساسية الثقيلة',
      subtitle: 'اختر التصميم، استعرض مواصفات القماش، وحدد مقاسك المفضل.',
      ctaLabel: 'عرض سريع',
    },
    'sec-craft': {
      secondaryTitle: 'أصل الخامات',
      secondaryBody: 'قطن برتغالي فاخر · صبغات آمنة ومعتمدة',
      title: 'محبوك بكثافة 280 غرام لكل متر مربع.',
      subtitle:
        'كل قميص من Ghosts Style مقصوص من خيوط قطنية عضوية طويلة التيلة، مغسول مسبقاً لمنع الانكماش مع ياقة لا تفقد تماسكها.',
      ctaLabel: 'استكشف الخامات',
    },
    'sec-pillars': {
      title: 'تفاصيل متقنة',
      subtitle: 'ثلاثة معايير أساسية في كل قطعة نقوم بتصميمها.',
      ctaLabel: 'عرض المواصفات',
      items: [
        {
          title: 'جيرسي ثقيل 280 GSM',
          detail: 'نسيج كثيف غير شفاف يزداد نعومة مع الغسيل دون أن يترهل.',
        },
        {
          title: 'ياقة محكمة الثبات',
          detail: 'ضلع قطني مرن 1x1 مصمم ليبقى ثابتاً ومسطحاً حول العنق.',
        },
        {
          title: 'غسيل ضد الانكماش',
          detail: 'معالج بالإنزيمات قبل الخياطة ليبقى مقاسك ثابتاً من اليوم الأول.',
        },
      ],
    },
  },
  en: {},
};

const PRODUCT_TRANSLATIONS: Record<
  AppLanguage,
  Record<string, { title: string; badge: string; fit: string; description: string }>
> = {
  dz: {
    'tee-chalk-280': {
      title: 'تريكو كول داير ثقيل — أبيض طباشيري',
      badge: 'إصدار أساسي',
      fit: 'أوفرسايز خفيف',
      description:
        'تريكو أبيض صافي مخدوم بقطن 280 GSM، كول مشدود 28mm و خياطة نقية تعيش معاك سنين.',
    },
    'tee-obsidian-box': {
      title: 'تريكو بوكس فيت — كحل مات',
      badge: 'الأكثر طلباً',
      fit: 'بوكس فيت عصري',
      description:
        'عريض شوية م الصدر بكتاف طايحين و طول مضبوط. لون كحل مات ما يبهتش و لمسة قماش فخمة.',
    },
    'tee-cobalt-arch': {
      title: 'تريكو غرافيك — أزرق كووبالت',
      badge: 'كمية محدودة',
      fit: 'عادي مريح',
      description:
        'أزرق كووبالت مصبوغ بصبغة تبقى ثابتة، مع طباعة معمارية ناعمة و قماش يتهوّى لكل الفصول.',
    },
    'tee-sage-dyed': {
      title: 'تريكو ستوديو — أخضر مرقد',
      badge: 'متوفر',
      fit: 'مفصّل ومريح',
      description:
        'لون أخضر هادي بصبغة خاصة تعطي طابع ناعم عند الخياطة، مبطّن بالقطن اللطيف م الداخل.',
    },
    'tee-atelier-duo': {
      title: 'باك زوج تريكوات (أبيض + كحل)',
      badge: 'عرض الثنائي',
      fit: 'أوفرسايز خفيف',
      description:
        'زوج تريكوات 280 GSM أبيض و كحل بسومة هايلة. نفس القصة المضبوطة و ضمان ما يشربوش.',
    },
    'tee-gallery-oversize': {
      title: 'تريكو أوفرسايز — بيج طبيعي',
      badge: '',
      fit: 'أوفرسايز ستوديو',
      description:
        'قطن خام طبيعي بلمسة راقية، كمام طوال شوية و كول مفتوح مريح لللبسة اليومية.',
    },
  },
  ar: {
    'tee-chalk-280': {
      title: 'قميص ياقة دائرية ثقيل — أبيض ناصع',
      badge: 'الإصدار الأساسي',
      fit: 'قصة مريحة',
      description:
        'قميص أبيض عضوي بوزن 280 GSM، يتميز بياقة محكمة بقياس 28mm وخياطة مخفية نظيفة.',
    },
    'tee-obsidian-box': {
      title: 'قميص بوكس فيت — أسود داكن',
      badge: 'الأكثر مبيعاً',
      fit: 'أكتاف منسدلة',
      description:
        'قصة أوسع عند الصدر مع أكتاف منسدلة وحافة مستقيمة، مصبوغ بلون أسود مطفي عالي الثبات.',
    },
    'tee-cobalt-arch': {
      title: 'قميص جرافيك معماري — أزرق كوبالت',
      badge: 'كمية محدودة',
      fit: 'قصة قياسية',
      description:
        'نسيج أزرق كوبالت مزين بطباعة خطية دقيقة عالية الجودة، مناسب للارتداء في جميع الفصول.',
    },
    'tee-sage-dyed': {
      title: 'قميص ستوديو مصبوغ — أخضر مرمي',
      badge: 'متوفر',
      fit: 'قصة متوازنة',
      description:
        'مصبوغ بدفعات صغيرة لعمق لوني متدرج عند الدرزات مع ملمس داخلي ناعم وشريط كتف معزز.',
    },
    'tee-atelier-duo': {
      title: 'باقة قميصين أساسيين (أبيض + أسود)',
      badge: 'باقة التوفير',
      fit: 'قصة مريحة',
      description:
        'احصل على القميص الأبيض والأسود بوزن 280 GSM معاً بسعر خاص وضمان عدم الانكماش.',
    },
    'tee-gallery-oversize': {
      title: 'قميص أكتاف منسدلة — بيج خام',
      badge: '',
      fit: 'أوفرسايز واسع',
      description:
        'خيوط قطنية خام غير مبيضة تمنح نسيجاً طبيعياً مميزاً مع أكمام طويلة وياقة واسعة أنيقة.',
    },
  },
  en: {},
};

const CATEGORY_TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  dz: {
    All: 'الكل',
    Heavyweight: 'ثقيل 280+',
    Oversized: 'أوفرسايز',
    Graphic: 'مطبوع',
    Essential: 'سامبل',
  },
  ar: {
    All: 'الكل',
    Heavyweight: 'وزن ثقيل',
    Oversized: 'قصة واسعة',
    Graphic: 'تصميم جرافيك',
    Essential: 'أساسي',
  },
  en: {
    All: 'All',
    Heavyweight: 'Heavyweight',
    Oversized: 'Oversized',
    Graphic: 'Graphic',
    Essential: 'Essential',
  },
};

const COLOR_TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  dz: {
    'Chalk White': 'أبيض طباشيري',
    Obsidian: 'كحل مات',
    Slate: 'رمادي',
    Cobalt: 'أزرق كوبالت',
    'Washed Sage': 'أخضر هادي',
    Stone: 'بيج حجري',
    'Chalk + Obsidian': 'أبيض + كحل',
    'Raw Ecru': 'بيج طبيعي',
  },
  ar: {
    'Chalk White': 'أبيض طباشيري',
    Obsidian: 'أسود داكن',
    Slate: 'رمادي صخري',
    Cobalt: 'أزرق كوبالت',
    'Washed Sage': 'أخضر مرمي',
    Stone: 'رمادي حجري',
    'Chalk + Obsidian': 'أبيض + أسود',
    'Raw Ecru': 'بيج خام',
  },
  en: {},
};

const ORDER_STATUS_TRANSLATIONS: Record<AppLanguage, Record<OrderStatus, string>> = {
  dz: {
    Pending: 'في الانتظار',
    Preparing: 'راهي تتوجد',
    Shipped: 'خرجت ف التوصيل',
    Delivered: 'وصلات',
  },
  ar: {
    Pending: 'قيد الانتظار',
    Preparing: 'جاري التجهيز',
    Shipped: 'تم الشحن',
    Delivered: 'تم التوصيل',
  },
  en: {
    Pending: 'Pending',
    Preparing: 'Preparing',
    Shipped: 'Shipped',
    Delivered: 'Delivered',
  },
};

export function translateCategory(category: string, lang: AppLanguage): string {
  return CATEGORY_TRANSLATIONS[lang]?.[category] || category;
}

export function translateColorName(colorName: string, lang: AppLanguage): string {
  return COLOR_TRANSLATIONS[lang]?.[colorName] || colorName;
}

export function translateOrderStatus(status: OrderStatus, lang: AppLanguage): string {
  return ORDER_STATUS_TRANSLATIONS[lang]?.[status] || status;
}

const LANG_FALLBACK_ORDER: AppLanguage[] = ['dz', 'ar', 'en'];

function resolveLocalizedField<T>(
  visitorLang: AppLanguage,
  translations: Partial<Record<AppLanguage, Record<string, unknown>>> | undefined,
  field: string,
  baseValue: T,
  defaultBaseValue: T | undefined,
  builtInTranslation: T | undefined,
  areEqual: (a: T, b: T) => boolean = (a, b) => a === b,
): T {
  const explicitForVisitor = translations?.[visitorLang]?.[field] as T | undefined;
  if (explicitForVisitor !== undefined) {
    return explicitForVisitor;
  }

  for (const fallbackLang of LANG_FALLBACK_ORDER) {
    const candidate = translations?.[fallbackLang]?.[field] as T | undefined;
    if (candidate !== undefined) {
      return candidate;
    }
  }

  if (defaultBaseValue !== undefined && areEqual(baseValue, defaultBaseValue)) {
    return builtInTranslation !== undefined ? builtInTranslation : baseValue;
  }

  return baseValue;
}

export function getFieldEditState(
  translations: Partial<Record<AppLanguage, Record<string, unknown>>> | undefined,
  lang: AppLanguage,
  field: string,
): 'edited' | 'inherited' | 'default' {
  if (translations?.[lang]?.[field] !== undefined) {
    return 'edited';
  }
  for (const other of LANG_FALLBACK_ORDER) {
    if (other !== lang && translations?.[other]?.[field] !== undefined) {
      return 'inherited';
    }
  }
  return 'default';
}

export function getInheritedSourceLanguage(
  translations: Partial<Record<AppLanguage, Record<string, unknown>>> | undefined,
  lang: AppLanguage,
  field: string,
): AppLanguage | null {
  if (translations?.[lang]?.[field] !== undefined) return null;
  for (const other of LANG_FALLBACK_ORDER) {
    if (other !== lang && translations?.[other]?.[field] !== undefined) {
      return other;
    }
  }
  return null;
}

export function localizeConfig(config: StoreConfig, lang: AppLanguage): StoreConfig {
  const builtInPromo =
    lang === 'dz'
      ? 'توصيل باطل كي تفوت 15,000 دج · قطن صافي 280 GSM مخدوم بإتقان'
      : lang === 'ar'
        ? 'توصيل مجاني للطلبات فوق 15,000 دج · قطن عضوي ثقيل 280 GSM بجودة عالية'
        : undefined;

  const builtInFooter =
    lang === 'dz'
      ? 'Ghosts Style — تريكوات قطن ثقيلة مخدومة لللبسة تاع كل يوم.'
      : lang === 'ar'
        ? 'Ghosts Style — دار القمصان القطنية الثقيلة المصممة للارتداء اليومي.'
        : undefined;

  const trMap = config.translations as
    | Partial<Record<AppLanguage, Record<string, unknown>>>
    | undefined;

  return {
    ...config,
    promoText: resolveLocalizedField(
      lang,
      trMap,
      'promoText',
      config.promoText,
      DEFAULT_STORE_CONFIG.promoText,
      builtInPromo,
      (a, b) => a.trim() === b.trim(),
    ),
    footerNote: resolveLocalizedField(
      lang,
      trMap,
      'footerNote',
      config.footerNote,
      DEFAULT_STORE_CONFIG.footerNote,
      builtInFooter,
      (a, b) => a.trim() === b.trim(),
    ),
    sections: config.sections.map((sec) => localizeSection(sec, lang)),
  };
}

export function localizeSection(section: StoreSection, lang: AppLanguage): StoreSection {
  const defaultSec = DEFAULT_STORE_CONFIG.sections.find((s) => s.id === section.id);
  const tr = SECTION_TRANSLATIONS[lang]?.[section.id];
  const trMap = section.translations as
    | Partial<Record<AppLanguage, Record<string, unknown>>>
    | undefined;

  return {
    ...section,
    title: resolveLocalizedField(
      lang,
      trMap,
      'title',
      section.title,
      defaultSec?.title,
      tr?.title,
    ),
    subtitle: resolveLocalizedField(
      lang,
      trMap,
      'subtitle',
      section.subtitle,
      defaultSec?.subtitle,
      tr?.subtitle,
    ),
    ctaLabel: resolveLocalizedField(
      lang,
      trMap,
      'ctaLabel',
      section.ctaLabel,
      defaultSec?.ctaLabel,
      tr?.ctaLabel,
    ),
    secondaryTitle: resolveLocalizedField(
      lang,
      trMap,
      'secondaryTitle',
      section.secondaryTitle,
      defaultSec?.secondaryTitle,
      tr?.secondaryTitle,
    ),
    secondaryBody: resolveLocalizedField(
      lang,
      trMap,
      'secondaryBody',
      section.secondaryBody,
      defaultSec?.secondaryBody,
      tr?.secondaryBody,
    ),
    items: resolveLocalizedField(
      lang,
      trMap,
      'items',
      section.items,
      defaultSec?.items,
      tr?.items,
      (a, b) => JSON.stringify(a) === JSON.stringify(b),
    ),
  };
}

export function localizeProduct(product: Product, lang: AppLanguage): Product {
  const defaultProd = DEFAULT_PRODUCTS.find((p) => p.id === product.id);
  const tr = PRODUCT_TRANSLATIONS[lang]?.[product.id];
  const trMap = product.translations as
    | Partial<Record<AppLanguage, Record<string, unknown>>>
    | undefined;

  return {
    ...product,
    title: resolveLocalizedField(
      lang,
      trMap,
      'title',
      product.title,
      defaultProd?.title,
      tr?.title,
    ),
    badge: resolveLocalizedField(
      lang,
      trMap,
      'badge',
      product.badge,
      defaultProd?.badge,
      tr?.badge,
    ),
    fit: resolveLocalizedField(
      lang,
      trMap,
      'fit',
      product.fit,
      defaultProd?.fit,
      tr?.fit,
    ),
    description: resolveLocalizedField(
      lang,
      trMap,
      'description',
      product.description,
      defaultProd?.description,
      tr?.description,
    ),
    colors: product.colors.map((c) => ({
      ...c,
      name: translateColorName(c.name, lang),
    })),
  };
}
