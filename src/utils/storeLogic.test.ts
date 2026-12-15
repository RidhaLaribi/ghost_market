import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToCart,
  calculateCartTotals,
  calculateCheckoutTotals,
  createCustomSection,
  filterAndSortProducts,
  formatCurrency,
  moveSection,
  normalizeAdminEmail,
  removeFromCart,
  sanitizeConfigForSave,
  sanitizeProductForSave,
  toggleSectionVisibility,
  updateCartQuantity,
  validateAdminEmailInput,
  validateAlgerianPhone,
  validateCheckoutInput,
} from './storeLogic';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_CONFIG } from '../data/defaultStore';

test('addToCart merges identical product + color + size and separates different sizes', () => {
  const prod = DEFAULT_PRODUCTS[0];
  let cart = addToCart([], prod, 'Chalk White', '#F3F2EE', 'M', 1);
  cart = addToCart(cart, prod, 'Chalk White', '#F3F2EE', 'M', 2);
  cart = addToCart(cart, prod, 'Chalk White', '#F3F2EE', 'L', 1);

  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(cart[1].quantity, 1);
});

test('calculateCheckoutTotals applies dynamic Wilaya & DeliveryType shipping in DA and free shipping at 15,000 DA', () => {
  const prod = DEFAULT_PRODUCTS[1]; // Monolith Box-Fit Tee — 6,200 DA
  const oneTee = addToCart([], prod, 'Obsidian', '#1E1F22', 'M', 1);

  const algerHome = calculateCheckoutTotals(oneTee, '16', 'home');
  assert.equal(algerHome.subtotal, 6200);
  assert.equal(algerHome.shippingCost, 600);
  assert.equal(algerHome.total, 6800);
  assert.equal(formatCurrency(algerHome.total), '6,800 DA');

  const algerDesk = calculateCheckoutTotals(oneTee, '16', 'stop_desk');
  assert.equal(algerDesk.shippingCost, 400);
  assert.equal(algerDesk.shippingCost < algerHome.shippingCost, true);
  assert.equal(algerDesk.total, 6600);

  const threeTees = updateCartQuantity(oneTee, oneTee[0].key, 2); // 3 * 6,200 = 18,600 DA
  const t2 = calculateCartTotals(threeTees);
  assert.equal(t2.subtotal, 18600);
  assert.equal(t2.shippingCost, 0);
  assert.equal(t2.total, 18600);
  assert.equal(t2.freeShippingRemaining, 0);

  const emptied = removeFromCart(threeTees, threeTees[0].key);
  assert.equal(emptied.length, 0);
});

test('filterAndSortProducts filters by category and search query and sorts by price', () => {
  const oversized = filterAndSortProducts(DEFAULT_PRODUCTS, 'Oversized', '', 'price_asc');
  assert.equal(oversized.length, 2);
  assert.equal(oversized[0].price <= oversized[1].price, true);

  const cobalt = filterAndSortProducts(DEFAULT_PRODUCTS, 'All', 'cobalt', 'featured');
  assert.equal(cobalt.length, 1);
  assert.equal(cobalt[0].id, 'tee-cobalt-arch');
});

test('moveSection and toggleSectionVisibility reorder and hide sections cleanly', () => {
  const initial = DEFAULT_STORE_CONFIG.sections;
  const moved = moveSection(initial, initial[1].id, 'up');
  assert.equal(moved[0].id, initial[1].id);
  assert.equal(moved[1].id, initial[0].id);

  const toggled = toggleSectionVisibility(moved, moved[0].id);
  assert.equal(toggled[0].enabled, false);

  const added = [...toggled, createCustomSection('banner', toggled.length)];
  assert.equal(added.length, initial.length + 1);
});

test('validateAlgerianPhone and validateCheckoutInput enforce Algerian phone and delivery rules', () => {
  assert.equal(validateAlgerianPhone('05 55 12 34 56').valid, true);
  assert.equal(validateAlgerianPhone('555123456').normalized, '+213 555 12 34 56');
  assert.equal(validateAlgerianPhone('12345').valid, false);

  assert.ok(
    validateCheckoutInput({
      customerName: 'A',
      customerPhone: '123',
      wilayaCode: '16',
      commune: 'Alger Centre',
      deliveryType: 'home',
      streetAddress: '12',
      stopDeskOffice: '',
    }),
  );

  assert.equal(
    validateCheckoutInput({
      customerName: 'Mohamed Amine',
      customerPhone: '05 55 12 34 56',
      wilayaCode: '16',
      commune: 'Bab Ezzouar',
      deliveryType: 'home',
      streetAddress: 'Cité 1200 Logements, Bâtiment B',
      stopDeskOffice: '',
    }),
    null,
  );

  assert.equal(
    validateCheckoutInput({
      customerName: 'Mohamed Amine',
      customerPhone: '+213 661 22 33 44',
      wilayaCode: '31',
      commune: 'Oran',
      deliveryType: 'stop_desk',
      streetAddress: '',
      stopDeskOffice: 'Yalidine — Oran Canastel / USTO',
    }),
    null,
  );
});

test('sanitizeConfigForSave and sanitizeProductForSave enforce blueprint bounds', () => {
  const badConfig = {
    ...DEFAULT_STORE_CONFIG,
    brandName: '   ',
    accentColor: 'not-a-hex',
    sections: Array.from({ length: 14 }, (_, i) => ({
      ...DEFAULT_STORE_CONFIG.sections[0],
      id: `s-${i}`,
    })),
  };
  const cleanConfig = sanitizeConfigForSave(badConfig);
  assert.equal(cleanConfig.brandName, 'Ghosts Style');
  assert.equal(cleanConfig.accentColor, '#2563EB');
  assert.equal(cleanConfig.sections.length, 10);

  const cleanProd = sanitizeProductForSave({
    ...DEFAULT_PRODUCTS[0],
    price: -10,
    title: '   ',
  });
  assert.equal(cleanProd.price, 0);
  assert.equal(cleanProd.title, 'Untitled T-Shirt');
});

test('normalizeAdminEmail and validateAdminEmailInput enforce valid, unique admin emails', () => {
  assert.equal(normalizeAdminEmail('  Teammate@Gmail.com '), 'teammate@gmail.com');
  assert.ok(validateAdminEmailInput('bad-email', 'ridalaribi26@gmail.com', []));
  assert.ok(
    validateAdminEmailInput('RIDALARIBI26@gmail.com', 'ridalaribi26@gmail.com', []),
  );
  assert.ok(
    validateAdminEmailInput('alice@gmail.com', 'ridalaribi26@gmail.com', ['Alice@gmail.com']),
  );
  assert.equal(
    validateAdminEmailInput('new.admin@gmail.com', 'ridalaribi26@gmail.com', ['alice@gmail.com']),
    null,
  );
});

test('i18n defaults to Algerian Darija and translates UI, currency, products, and checkout errors across dz, ar, and en', async () => {
  const {
    DEFAULT_LANGUAGE,
    getLanguageMeta,
    getUiStrings,
    localizeConfig,
    localizeProduct,
    translateCategory,
  } = await import('../i18n/translations');

  assert.equal(DEFAULT_LANGUAGE, 'dz');
  assert.equal(getLanguageMeta('dz').dir, 'rtl');
  assert.equal(getLanguageMeta('ar').dir, 'rtl');
  assert.equal(getLanguageMeta('en').dir, 'ltr');

  assert.equal(formatCurrency(6200, 'dz'), '6,200 دج');
  assert.equal(formatCurrency(6200, 'ar'), '6,200 دج');
  assert.equal(formatCurrency(6200, 'en'), '6,200 DA');

  const dzStrings = getUiStrings('dz');
  const arStrings = getUiStrings('ar');
  const enStrings = getUiStrings('en');
  assert.notEqual(dzStrings.addToBag, arStrings.addToBag);
  assert.notEqual(dzStrings.homeDelivery, enStrings.homeDelivery);

  assert.equal(translateCategory('Oversized', 'dz'), 'أوفرسايز');
  assert.equal(translateCategory('Oversized', 'ar'), 'قصة واسعة');
  assert.equal(translateCategory('Oversized', 'en'), 'Oversized');

  const dzConfig = localizeConfig(DEFAULT_STORE_CONFIG, 'dz');
  assert.notEqual(dzConfig.sections[0].title, DEFAULT_STORE_CONFIG.sections[0].title);

  // Admin-customized product title must be preserved across languages
  const customProduct = { ...DEFAULT_PRODUCTS[0], title: 'Custom Drop #99' };
  assert.equal(localizeProduct(customProduct, 'dz').title, 'Custom Drop #99');
  assert.notEqual(localizeProduct(DEFAULT_PRODUCTS[0], 'dz').title, DEFAULT_PRODUCTS[0].title);

  const dzError = validateCheckoutInput(
    {
      customerName: 'A',
      customerPhone: '123',
      wilayaCode: '16',
      commune: 'Alger Centre',
      deliveryType: 'home',
      streetAddress: '12',
      stopDeskOffice: '',
    },
    'dz',
  );
  assert.equal(dzError, dzStrings.errEnterFullName);
});

test('admin single-language edits appear across all languages and custom per-language edits resolve independently', async () => {
  const { localizeConfig, localizeProduct } = await import('../i18n/translations');

  // 1. Editing ONLY Darija on a default product shows that edit on dz, ar, AND en
  const singleLangProduct = sanitizeProductForSave({
    ...DEFAULT_PRODUCTS[0],
    translations: {
      dz: { title: 'تريكو الشتاء الجديد' },
    },
  });
  assert.equal(localizeProduct(singleLangProduct, 'dz').title, 'تريكو الشتاء الجديد');
  assert.equal(localizeProduct(singleLangProduct, 'ar').title, 'تريكو الشتاء الجديد');
  assert.equal(localizeProduct(singleLangProduct, 'en').title, 'تريكو الشتاء الجديد');

  // Unedited fields on that same product still keep their per-language built-in translations
  assert.notEqual(
    localizeProduct(singleLangProduct, 'dz').description,
    localizeProduct(singleLangProduct, 'en').description,
  );

  // 2. Editing ONLY English on a default product shows that edit on dz, ar, AND en
  const englishOnlyProduct = sanitizeProductForSave({
    ...DEFAULT_PRODUCTS[1],
    translations: {
      en: { badge: 'VIP Drop' },
    },
  });
  assert.equal(localizeProduct(englishOnlyProduct, 'en').badge, 'VIP Drop');
  assert.equal(localizeProduct(englishOnlyProduct, 'dz').badge, 'VIP Drop');
  assert.equal(localizeProduct(englishOnlyProduct, 'ar').badge, 'VIP Drop');

  // 3. Editing multiple languages independently resolves each language accurately
  const multiLangConfig = sanitizeConfigForSave({
    ...DEFAULT_STORE_CONFIG,
    translations: {
      dz: { promoText: 'توصيل باطل في دزاير' },
      ar: { promoText: 'شحن مجاني في الجزائر' },
      en: { promoText: 'Free shipping in Algeria' },
    },
    sections: DEFAULT_STORE_CONFIG.sections.map((s) =>
      s.id === 'sec-hero'
        ? {
            ...s,
            translations: {
              ar: { title: 'تشكيلة الشتاء الفاخرة' },
            },
          }
        : s,
    ),
  });
  assert.equal(localizeConfig(multiLangConfig, 'dz').promoText, 'توصيل باطل في دزاير');
  assert.equal(localizeConfig(multiLangConfig, 'ar').promoText, 'شحن مجاني في الجزائر');
  assert.equal(localizeConfig(multiLangConfig, 'en').promoText, 'Free shipping in Algeria');

  // Section edited only in Arabic shows Arabic edit in Darija and English as well
  assert.equal(localizeConfig(multiLangConfig, 'dz').sections[0].title, 'تشكيلة الشتاء الفاخرة');
  assert.equal(localizeConfig(multiLangConfig, 'ar').sections[0].title, 'تشكيلة الشتاء الفاخرة');
  assert.equal(localizeConfig(multiLangConfig, 'en').sections[0].title, 'تشكيلة الشتاء الفاخرة');
});


