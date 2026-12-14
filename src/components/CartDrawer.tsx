import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, Order, PaymentMethod, StoreConfig } from '../types/store';
import {
  buildOrderRecord,
  calculateCartTotals,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  validateCheckoutInput,
} from '../utils/storeLogic';
import { getHeadingFontFamily, getRadiusValue, ThemePalette } from '../utils/themeTokens';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  config: StoreConfig;
  palette: ThemePalette;
  currentUser: { uid: string; email: string | null; displayName: string | null; emailVerified: boolean } | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (order: Order) => Promise<void>;
  onSignInGoogle: () => Promise<void>;
  onTrackCreatedOrder: (orderCode: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  cart,
  config,
  palette,
  currentUser,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onSignInGoogle,
  onTrackCreatedOrder,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState(currentUser?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card_demo');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);
  const totals = calculateCartTotals(cart);
  const freeProgress = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errorMsg = validateCheckoutInput({
      customerName,
      customerEmail,
      shippingAddress,
      city,
      postalCode,
      paymentMethod,
    });
    if (errorMsg) {
      setFormError(errorMsg);
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const canCloud = Boolean(currentUser?.uid && currentUser.emailVerified);
      const order = buildOrderRecord(
        {
          customerName,
          customerEmail,
          shippingAddress,
          city,
          postalCode,
          paymentMethod,
        },
        cart,
        canCloud && currentUser ? currentUser.uid : 'guest-local',
        canCloud ? 'cloud' : 'local',
      );
      await onPlaceOrder(order);
      setConfirmedOrder(order);
      setStep('confirmed');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('bag');
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={resetAndClose}
    >
      <aside
        className="w-full max-w-md h-full flex flex-col border-l shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          color: palette.text,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: palette.border }}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4" />
            <h2 className="text-base font-semibold" style={{ fontFamily: headingFont }}>
              {step === 'bag' && `Your Bag (${totals.itemCount})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close bag drawer"
            className="p-1.5 hover:opacity-70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6 py-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 shrink-0 mt-0.5"
                  style={{ color: config.accentColor }}
                />
                <div className="space-y-1">
                  <p className="text-lg font-bold" style={{ fontFamily: headingFont }}>
                    Order {confirmedOrder.orderCode} Confirmed
                  </p>
                  <p className="text-sm" style={{ color: palette.muted }}>
                    Preparing shipment for {confirmedOrder.customerName}. Confirmation sent to{' '}
                    {confirmedOrder.customerEmail}.
                  </p>
                </div>
              </div>

              <div
                className="border p-4 space-y-3 text-sm"
                style={{
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.border,
                  borderRadius: radius,
                }}
              >
                <div className="flex justify-between">
                  <span style={{ color: palette.muted }}>Order Code</span>
                  <span className="font-mono font-semibold">{confirmedOrder.orderCode}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: palette.muted }}>Status</span>
                  <span className="font-medium">{confirmedOrder.status}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: palette.muted }}>Payment</span>
                  <span>
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery'
                      : 'Card Checkout'}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t" style={{ borderColor: palette.border }}>
                  <span className="font-semibold">Total</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatCurrency(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const code = confirmedOrder.orderCode;
                    resetAndClose();
                    onTrackCreatedOrder(code);
                  }}
                  className="w-full py-3 text-sm font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: config.accentColor, borderRadius: radius }}
                >
                  Track Order Status
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full py-2.5 text-sm font-medium border cursor-pointer"
                  style={{ borderColor: palette.border, borderRadius: radius }}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {!currentUser && (
                <div
                  className="p-3.5 border text-xs space-y-2"
                  style={{
                    backgroundColor: palette.subtleSurface,
                    borderColor: palette.border,
                    borderRadius: radius,
                  }}
                >
                  <p style={{ color: palette.muted }}>
                    Sign in with Google to save your order to your account, or place a quick guest order below.
                  </p>
                  <button
                    type="button"
                    onClick={onSignInGoogle}
                    className="underline font-semibold cursor-pointer"
                    style={{ color: config.accentColor }}
                  >
                    Sign in with Google
                  </button>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-3 text-xs font-medium border border-red-400 bg-red-50 text-red-800"
                  style={{ borderRadius: radius }}
                >
                  {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="checkout-name" className="block text-xs font-medium">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3 py-2.5 text-sm border outline-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    borderRadius: radius,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-email" className="block text-xs font-medium">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3 py-2.5 text-sm border outline-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    borderRadius: radius,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-address" className="block text-xs font-medium">
                  Shipping Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="450 Mercer Street, Apt 4B"
                  className="w-full px-3 py-2.5 text-sm border outline-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    borderRadius: radius,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="checkout-city" className="block text-xs font-medium">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full px-3 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      borderRadius: radius,
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="checkout-postal" className="block text-xs font-medium">
                    Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10013"
                    className="w-full px-3 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      borderRadius: radius,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-medium">Payment Method</span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card_demo')}
                    className="p-2.5 text-xs font-semibold border cursor-pointer"
                    style={{
                      borderColor:
                        paymentMethod === 'card_demo' ? config.accentColor : palette.border,
                      backgroundColor:
                        paymentMethod === 'card_demo' ? palette.subtleSurface : 'transparent',
                      borderRadius: radius,
                    }}
                  >
                    Card Express
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className="p-2.5 text-xs font-semibold border cursor-pointer"
                    style={{
                      borderColor:
                        paymentMethod === 'cod' ? config.accentColor : palette.border,
                      backgroundColor:
                        paymentMethod === 'cod' ? palette.subtleSurface : 'transparent',
                      borderRadius: radius,
                    }}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>
            </form>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag className="w-8 h-8 opacity-40" />
              <p className="text-sm font-medium">Your shopping bag is empty.</p>
              <p className="text-xs max-w-xs" style={{ color: palette.muted }}>
                Explore our heavyweight 280 GSM T-shirts and add your preferred fit and color.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Free shipping bar */}
              <div
                className="p-3.5 border space-y-2"
                style={{
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.border,
                  borderRadius: radius,
                }}
              >
                <p className="text-xs font-medium">
                  {totals.freeShippingRemaining > 0
                    ? `Add ${formatCurrency(totals.freeShippingRemaining)} more for free express shipping`
                    : 'You unlocked complimentary express shipping'}
                </p>
                <div className="w-full h-1.5 bg-black/10 overflow-hidden" style={{ borderRadius: radius }}>
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${freeProgress}%`,
                      backgroundColor: config.accentColor,
                    }}
                  />
                </div>
              </div>

              {/* Cart items */}
              <div className="divide-y" style={{ borderColor: palette.border }}>
                {cart.map((item) => (
                  <div key={item.key} className="py-4 flex gap-4">
                    <div
                      className="w-20 h-20 shrink-0 overflow-hidden"
                      style={{
                        backgroundColor: palette.subtleSurface,
                        borderRadius: radius,
                      }}
                    >
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{item.title}</p>
                          <p className="text-xs" style={{ color: palette.muted }}>
                            {item.colorName} · Size {item.size}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div
                          className="inline-flex items-center border h-8"
                          style={{ borderColor: palette.border, borderRadius: radius }}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease quantity for ${item.title}`}
                            className="px-2 h-full hover:opacity-70 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase quantity for ${item.title}`}
                            className="px-2 h-full hover:opacity-70 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-mono font-semibold tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && step !== 'confirmed' && (
          <div
            className="p-6 border-t space-y-4"
            style={{ borderColor: palette.border, backgroundColor: palette.surface }}
          >
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between" style={{ color: palette.muted }}>
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between" style={{ color: palette.muted }}>
                <span>Shipping</span>
                <span className="font-mono tabular-nums">
                  {totals.shippingCost === 0 ? 'Free' : formatCurrency(totals.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t font-semibold" style={{ borderColor: palette.border }}>
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatCurrency(totals.total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 text-sm font-semibold text-white cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundColor: config.accentColor, borderRadius: radius }}
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 text-sm font-medium border cursor-pointer"
                  style={{ borderColor: palette.border, borderRadius: radius }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 text-sm font-semibold text-white cursor-pointer hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: config.accentColor, borderRadius: radius }}
                >
                  {submitting ? 'Placing Order...' : `Place Order · ${formatCurrency(totals.total)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
