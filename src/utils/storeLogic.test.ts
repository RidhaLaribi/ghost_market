import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToCart,
  calculateCartTotals,
  createCustomSection,
  filterAndSortProducts,
  moveSection,
  removeFromCart,
  sanitizeConfigForSave,
  sanitizeProductForSave,
  toggleSectionVisibility,
  updateCartQuantity,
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

test('calculateCartTotals applies shipping under $120 and free shipping at or above $120', () => {
  const prod = DEFAULT_PRODUCTS[0]; // $58
  const oneTee = addToCart([], prod, 'Chalk White', '#F3F2EE', 'M', 1);
  const t1 = calculateCartTotals(oneTee);
  assert.equal(t1.subtotal, 58);
  assert.equal(t1.shippingCost, 12);
  assert.equal(t1.total, 70);
  assert.equal(t1.freeShippingRemaining, 62);

  const threeTees = updateCartQuantity(oneTee, oneTee[0].key, 2); // 3 * 58 = 174
  const t2 = calculateCartTotals(threeTees);
  assert.equal(t2.subtotal, 174);
  assert.equal(t2.shippingCost, 0);
  assert.equal(t2.total, 174);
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

test('validateCheckoutInput catches invalid inputs and accepts complete input', () => {
  assert.ok(
    validateCheckoutInput({
      customerName: 'A',
      customerEmail: 'bad-email',
      shippingAddress: '12',
      city: 'NY',
      postalCode: '10001',
      paymentMethod: 'cod',
    }),
  );

  assert.equal(
    validateCheckoutInput({
      customerName: 'Rida Laribi',
      customerEmail: 'rida@example.com',
      shippingAddress: '450 Mercer Street, Apt 4B',
      city: 'New York',
      postalCode: '10013',
      paymentMethod: 'card_demo',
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
  assert.equal(cleanConfig.brandName, 'Koto Apparel');
  assert.equal(cleanConfig.accentColor, '#1D4ED8');
  assert.equal(cleanConfig.sections.length, 10);

  const cleanProd = sanitizeProductForSave({
    ...DEFAULT_PRODUCTS[0],
    price: -10,
    title: '   ',
  });
  assert.equal(cleanProd.price, 0);
  assert.equal(cleanProd.title, 'Untitled T-Shirt');
});
