import React, { useState } from 'react';
import {
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Home,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { ALGERIA_WILAYAS, getWilayaByCode } from '../data/algeriaLocations';
import {
  DEFAULT_LANGUAGE,
  getUiStrings,
  translateColorName,
} from '../i18n/translations';
import { AppLanguage, CartItem, DeliveryType, Order, StoreConfig } from '../types/store';
import {
  buildOrderRecord,
  calculateCheckoutTotals,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  validateCheckoutInput,
} from '../utils/storeLogic';
import {
  getHeadingFontFamily,
  getRadiusValue,
  getReadableAccent,
  ThemePalette,
} from '../utils/themeTokens';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  config: StoreConfig;
  palette: ThemePalette;
  language?: AppLanguage;
  currentUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
  } | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (order: Order) => Promise<void>;
  onTrackCreatedOrder: (orderCode: string) => void;
}

const DEFAULT_WILAYA = getWilayaByCode('16');

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  cart,
  config,
  palette,
  language = DEFAULT_LANGUAGE,
  currentUser,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onTrackCreatedOrder,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState(DEFAULT_WILAYA.code);
  const [commune, setCommune] = useState(DEFAULT_WILAYA.communes[0] || 'Alger Centre');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('home');
  const [streetAddress, setStreetAddress] = useState('');
  const [stopDeskOffice, setStopDeskOffice] = useState(
    DEFAULT_WILAYA.stopDesks[0] || '',
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const t = getUiStrings(language);
  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);
  const readableAccent = getReadableAccent(config.accentColor, palette.isDark);
  const activeWilaya = getWilayaByCode(wilayaCode);
  const totals = calculateCheckoutTotals(cart, activeWilaya.code, deliveryType);
  const freeProgress = Math.min(
    100,
    Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100),
  );

  const handleWilayaChange = (nextCode: string) => {
    const nextWilaya = getWilayaByCode(nextCode);
    setWilayaCode(nextWilaya.code);
    setCommune(nextWilaya.communes[0] || nextWilaya.name);
    setStopDeskOffice(nextWilaya.stopDesks[0] || `Express Desk — ${nextWilaya.name}`);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errorMsg = validateCheckoutInput(
      {
        customerName,
        customerPhone,
        wilayaCode: activeWilaya.code,
        commune,
        deliveryType,
        streetAddress,
        stopDeskOffice,
      },
      language,
    );
    if (errorMsg) {
      setFormError(errorMsg);
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const uid =
        currentUser?.uid && currentUser.emailVerified ? currentUser.uid : 'guest';
      const order = buildOrderRecord(
        {
          customerName,
          customerPhone,
          wilayaCode: activeWilaya.code,
          commune,
          deliveryType,
          streetAddress,
          stopDeskOffice,
        },
        cart,
        uid,
        'cloud',
      );
      await onPlaceOrder(order);
      setConfirmedOrder(order);
      setStep('confirmed');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.unableToPlaceOrder);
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
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={step === 'checkout' ? t.checkoutDetails : t.yourBag(totals.itemCount)}
      onClick={resetAndClose}
    >
      <aside
        className="w-full max-w-md h-full flex flex-col border-s shadow-2xl"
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
              {step === 'bag' && t.yourBag(totals.itemCount)}
              {step === 'checkout' && t.checkoutDetails}
              {step === 'confirmed' && t.orderConfirmed}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.closeBagAria}
            className="p-1.5 hover:opacity-70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6 py-2">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 shrink-0 mt-0.5"
                  style={{ color: readableAccent }}
                />
                <div className="space-y-1">
                  <p className="text-lg font-bold" style={{ fontFamily: headingFont }}>
                    {t.orderConfirmedHeading(confirmedOrder.orderCode)}
                  </p>
                  <p className="text-sm" style={{ color: palette.muted }}>
                    {t.thankYouCallMessage(
                      confirmedOrder.customerName,
                      confirmedOrder.customerPhone,
                    )}
                  </p>
                </div>
              </div>

              <div
                className="border p-4 space-y-2.5 text-sm"
                style={{
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.border,
                  borderRadius: radius,
                }}
              >
                <div className="flex justify-between gap-3">
                  <span style={{ color: palette.muted }}>{t.orderCode}</span>
                  <span className="font-mono font-semibold" dir="ltr">
                    {confirmedOrder.orderCode}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span style={{ color: palette.muted }}>{t.location}</span>
                  <span className="text-end font-medium">
                    {confirmedOrder.wilayaCode} - {confirmedOrder.wilayaName} ·{' '}
                    {confirmedOrder.commune}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span style={{ color: palette.muted }}>{t.deliveryType}</span>
                  <span className="font-medium">
                    {confirmedOrder.deliveryType === 'stop_desk'
                      ? t.stopDesk
                      : t.homeDelivery}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span style={{ color: palette.muted }}>{t.destination}</span>
                  <span className="text-end max-w-[60%] break-words">
                    {confirmedOrder.shippingAddress}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span style={{ color: palette.muted }}>{t.payment}</span>
                  <span>{t.cashOnDelivery}</span>
                </div>
                <div
                  className="flex justify-between pt-2.5 border-t"
                  style={{ borderColor: palette.border }}
                >
                  <span className="font-semibold">{t.totalToPay}</span>
                  <span className="font-mono font-semibold tabular-nums" dir="ltr">
                    {formatCurrency(confirmedOrder.total, language)}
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
                  className="w-full py-3 text-sm font-semibold text-white cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: config.accentColor, borderRadius: radius }}
                >
                  {t.trackOrderStatusBtn}
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full py-2.5 text-sm font-medium border cursor-pointer hover:opacity-80"
                  style={{ borderColor: palette.border, borderRadius: radius }}
                >
                  {t.continueShoppingBtn}
                </button>
              </div>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="p-3 text-xs font-medium border"
                  style={{
                    borderRadius: radius,
                    borderColor: palette.isDark ? 'rgba(248, 113, 113, 0.45)' : '#F87171',
                    backgroundColor: palette.isDark ? 'rgba(239, 68, 68, 0.14)' : '#FEF2F2',
                    color: palette.isDark ? '#FCA5A5' : '#991B1B',
                  }}
                >
                  {formError}
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-1.5">
                <label htmlFor="checkout-name" className="block text-xs font-medium">
                  {t.fullName}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full px-3 py-2.5 text-sm border outline-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                    borderRadius: radius,
                  }}
                />
              </div>

              {/* Mandatory Phone Number (always LTR for +213 format) */}
              <div className="space-y-1.5">
                <label htmlFor="checkout-phone" className="block text-xs font-medium">
                  {t.phoneNumber}{' '}
                  <span style={{ color: palette.muted }}>{t.phoneCallHint}</span>
                </label>
                <div
                  dir="ltr"
                  className="flex items-center border overflow-hidden"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    borderRadius: radius,
                  }}
                >
                  <div
                    className="px-3 py-2.5 text-xs font-mono font-semibold border-r inline-flex items-center gap-1.5 shrink-0"
                    style={{
                      backgroundColor: palette.subtleSurface,
                      borderColor: palette.border,
                      color: palette.text,
                    }}
                  >
                    <Phone className="w-3.5 h-3.5" style={{ color: readableAccent }} />
                    <span>+213</span>
                  </div>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="05 55 12 34 56"
                    className="flex-1 min-w-0 px-3 py-2.5 text-sm bg-transparent outline-none font-mono"
                    style={{ color: palette.text }}
                  />
                </div>
              </div>

              {/* Side-by-side Wilaya & Commune */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="checkout-wilaya" className="block text-xs font-medium">
                    {t.wilaya}
                  </label>
                  <select
                    id="checkout-wilaya"
                    dir="ltr"
                    value={activeWilaya.code}
                    onChange={(e) => handleWilayaChange(e.target.value)}
                    className="w-full px-2.5 py-2.5 text-sm border outline-none cursor-pointer text-start"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                      borderRadius: radius,
                    }}
                  >
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} - {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="checkout-commune" className="block text-xs font-medium">
                    {t.commune}
                  </label>
                  <select
                    id="checkout-commune"
                    dir="ltr"
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    className="w-full px-2.5 py-2.5 text-sm border outline-none cursor-pointer text-start"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                      borderRadius: radius,
                    }}
                  >
                    {activeWilaya.communes.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Delivery Type Toggle */}
              <div className="space-y-2 pt-0.5">
                <span className="block text-xs font-medium">{t.deliveryType}</span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={deliveryType === 'home'}
                    onClick={() => setDeliveryType('home')}
                    className="p-3 border text-start transition-colors cursor-pointer space-y-1"
                    style={{
                      borderColor:
                        deliveryType === 'home' ? config.accentColor : palette.border,
                      backgroundColor:
                        deliveryType === 'home' ? palette.subtleSurface : palette.bg,
                      borderRadius: radius,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <Home className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.homeDelivery}</span>
                      </span>
                      {deliveryType === 'home' && (
                        <Check
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: readableAccent }}
                        />
                      )}
                    </div>
                    <p
                      className="text-[11px] font-mono"
                      style={{ color: palette.muted }}
                    >
                      {totals.subtotal >= FREE_SHIPPING_THRESHOLD ? (
                        t.free
                      ) : (
                        <span dir="ltr">{formatCurrency(activeWilaya.homeFee, language)}</span>
                      )}
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={deliveryType === 'stop_desk'}
                    onClick={() => setDeliveryType('stop_desk')}
                    className="p-3 border text-start transition-colors cursor-pointer space-y-1"
                    style={{
                      borderColor:
                        deliveryType === 'stop_desk'
                          ? config.accentColor
                          : palette.border,
                      backgroundColor:
                        deliveryType === 'stop_desk' ? palette.subtleSurface : palette.bg,
                      borderRadius: radius,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.stopDesk}</span>
                      </span>
                      {deliveryType === 'stop_desk' && (
                        <Check
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: readableAccent }}
                        />
                      )}
                    </div>
                    <p
                      className="text-[11px] font-mono"
                      style={{ color: palette.muted }}
                    >
                      {totals.subtotal >= FREE_SHIPPING_THRESHOLD ? (
                        t.free
                      ) : (
                        <>
                          <span dir="ltr">
                            {formatCurrency(activeWilaya.stopDeskFee, language)}
                          </span>{' '}
                          · {t.saveTag}
                        </>
                      )}
                    </p>
                  </button>
                </div>
              </div>

              {/* Conditional Street Address vs Stop Desk Office */}
              {deliveryType === 'home' ? (
                <div className="space-y-1.5">
                  <label htmlFor="checkout-address" className="block text-xs font-medium">
                    {t.streetAddress}
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder={t.streetAddressPlaceholder}
                    className="w-full px-3 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                      borderRadius: radius,
                    }}
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label htmlFor="checkout-stop-desk" className="block text-xs font-medium">
                    {t.stopDeskOffice(activeWilaya.name)}
                  </label>
                  <select
                    id="checkout-stop-desk"
                    value={stopDeskOffice}
                    onChange={(e) => setStopDeskOffice(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border outline-none cursor-pointer"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.text,
                      borderRadius: radius,
                    }}
                  >
                    {activeWilaya.stopDesks.map((desk) => (
                      <option key={desk} value={desk}>
                        {desk}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Payment Method: Cash on Delivery only */}
              <div className="space-y-1.5 pt-0.5">
                <span className="block text-xs font-medium">{t.paymentMethod}</span>
                <div
                  className="p-3.5 border flex items-center justify-between gap-3"
                  style={{
                    borderColor: config.accentColor,
                    backgroundColor: palette.subtleSurface,
                    borderRadius: radius,
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <Banknote
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: readableAccent }}
                    />
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold">{t.cashOnDelivery}</p>
                      <p className="text-[11px]" style={{ color: palette.muted }}>
                        {t.codNote}
                      </p>
                    </div>
                  </div>
                  <Check
                    className="w-4 h-4 shrink-0"
                    style={{ color: readableAccent }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </form>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag className="w-8 h-8 opacity-40" />
              <p className="text-sm font-medium">{t.emptyBagTitle}</p>
              <p className="text-xs max-w-xs" style={{ color: palette.muted }}>
                {t.emptyBagSubtitle}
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
                    ? t.freeShippingRemaining(
                        formatCurrency(totals.freeShippingRemaining, language),
                      )
                    : t.freeShippingUnlocked}
                </p>
                <div
                  className="w-full h-1.5 overflow-hidden"
                  style={{
                    borderRadius: radius,
                    backgroundColor: palette.isDark
                      ? 'rgba(255, 255, 255, 0.12)'
                      : 'rgba(0, 0, 0, 0.08)',
                  }}
                >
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
              <div>
                {cart.map((item) => (
                  <div
                    key={item.key}
                    className="py-4 flex gap-4 border-b last:border-b-0"
                    style={{ borderColor: palette.border }}
                  >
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
                            {translateColorName(item.colorName, language)} · {t.sizePrefix}{' '}
                            {item.size}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={t.removeItemAria(item.title)}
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
                            aria-label={t.decreaseItemAria(item.title)}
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
                            aria-label={t.increaseItemAria(item.title)}
                            className="px-2 h-full hover:opacity-70 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-mono font-semibold tabular-nums" dir="ltr">
                          {formatCurrency(item.price * item.quantity, language)}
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
                <span>{t.subtotal}</span>
                <span className="font-mono tabular-nums" dir="ltr">
                  {formatCurrency(totals.subtotal, language)}
                </span>
              </div>
              <div className="flex justify-between" style={{ color: palette.muted }}>
                <span>
                  {t.shipping}{' '}
                  {step === 'checkout' &&
                    `(${activeWilaya.name} · ${
                      deliveryType === 'stop_desk' ? t.stopDeskShort : t.homeShort
                    })`}
                </span>
                <span className="font-mono tabular-nums" dir="ltr">
                  {totals.shippingCost === 0
                    ? t.free
                    : formatCurrency(totals.shippingCost, language)}
                </span>
              </div>
              <div
                className="flex justify-between pt-2 border-t font-semibold"
                style={{ borderColor: palette.border }}
              >
                <span>{t.total}</span>
                <span className="font-mono tabular-nums" dir="ltr">
                  {formatCurrency(totals.total, language)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 text-sm font-semibold text-white cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundColor: config.accentColor, borderRadius: radius }}
              >
                {t.proceedToCheckout}
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 text-sm font-medium border cursor-pointer"
                  style={{ borderColor: palette.border, borderRadius: radius }}
                >
                  {t.back}
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 text-sm font-semibold text-white cursor-pointer hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: config.accentColor, borderRadius: radius }}
                >
                  {submitting
                    ? t.confirmingOrder
                    : t.confirmOrder(formatCurrency(totals.total, language))}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
