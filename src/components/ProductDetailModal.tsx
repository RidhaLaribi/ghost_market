import React, { useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  DEFAULT_LANGUAGE,
  getUiStrings,
  localizeProduct,
  translateCategory,
} from '../i18n/translations';
import { AppLanguage, Product, StoreConfig } from '../types/store';
import { formatCurrency } from '../utils/storeLogic';
import { getHeadingFontFamily, getRadiusValue, ThemePalette } from '../utils/themeTokens';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  config: StoreConfig;
  palette: ThemePalette;
  language?: AppLanguage;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    colorName: string,
    colorHex: string,
    size: string,
    quantity: number,
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  config,
  palette,
  language = DEFAULT_LANGUAGE,
  onClose,
  onAddToCart,
}) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<'primary' | 'secondary'>('primary');
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const t = getUiStrings(language);
  const localized = localizeProduct(product, language);
  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);
  const color = localized.colors[selectedColorIdx] || localized.colors[0] || {
    name: 'Default',
    hex: '#1E1F22',
  };
  const currentSize =
    selectedSize && localized.sizes.includes(selectedSize)
      ? selectedSize
      : localized.sizes[0] || 'M';
  const displayImage =
    activeImage === 'secondary' && localized.secondaryImageUrl
      ? localized.secondaryImageUrl
      : localized.imageUrl;

  const handleAdd = () => {
    onAddToCart(localized, color.name, color.hex, currentSize, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={localized.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto border shadow-2xl grid grid-cols-1 md:grid-cols-12"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          color: palette.text,
          borderRadius: radius,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gallery */}
        <div
          className="md:col-span-6 p-5 flex flex-col gap-3"
          style={{ backgroundColor: palette.subtleSurface }}
        >
          <div className="aspect-[4/3] w-full overflow-hidden" style={{ borderRadius: radius }}>
            <ResilientImage
              src={displayImage}
              alt={localized.title}
              className="w-full h-full object-cover"
            />
          </div>

          {localized.secondaryImageUrl && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveImage('primary')}
                aria-label={t.primaryAngleAria}
                className="w-20 aspect-[4/3] overflow-hidden border-2 cursor-pointer"
                style={{
                  borderColor:
                    activeImage === 'primary' ? config.accentColor : 'transparent',
                  borderRadius: radius,
                }}
              >
                <ResilientImage
                  src={localized.imageUrl}
                  alt={localized.title}
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                type="button"
                onClick={() => setActiveImage('secondary')}
                aria-label={t.alternateAngleAria}
                className="w-20 aspect-[4/3] overflow-hidden border-2 cursor-pointer"
                style={{
                  borderColor:
                    activeImage === 'secondary' ? config.accentColor : 'transparent',
                  borderRadius: radius,
                }}
              >
                <ResilientImage
                  src={localized.secondaryImageUrl}
                  alt={localized.title}
                  className="w-full h-full object-cover"
                />
              </button>
            </div>
          )}
        </div>

        {/* Purchase module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: palette.muted }}>
                <span>{translateCategory(localized.category, language)}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">{localized.fabricWeight}</span>
                <span aria-hidden="true">·</span>
                <span>{localized.fit}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeProductModalAria}
                className="p-1.5 hover:opacity-70 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2
              className="text-2xl font-bold tracking-tight"
              style={{ fontFamily: headingFont }}
            >
              {localized.title}
            </h2>

            <div className="flex items-baseline gap-3">
              <span className="text-xl font-semibold tabular-nums font-mono" dir="ltr">
                {formatCurrency(localized.price, language)}
              </span>
              {localized.compareAtPrice > localized.price && (
                <span
                  className="text-sm line-through tabular-nums font-mono"
                  dir="ltr"
                  style={{ color: palette.muted }}
                >
                  {formatCurrency(localized.compareAtPrice, language)}
                </span>
              )}
              <span className="text-xs ms-auto" style={{ color: palette.muted }}>
                {localized.stock > 0 ? t.inStock(localized.stock) : t.soldOut}
              </span>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
              {localized.description}
            </p>

            {/* Color selector */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium">
                {t.colorLabel}: <span style={{ color: palette.muted }}>{color.name}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {localized.colors.map((c, idx) => {
                  const selected = idx === selectedColorIdx;
                  return (
                    <button
                      key={`${c.name}-${idx}`}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      aria-label={`${t.colorLabel}: ${c.name}`}
                      aria-pressed={selected}
                      className="w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
                      style={{
                        backgroundColor: c.hex,
                        borderColor: selected
                          ? config.accentColor
                          : palette.isDark
                            ? 'rgba(255, 255, 255, 0.28)'
                            : palette.border,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size selector */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-medium">{t.sizeLabel}</div>
              <div className="flex flex-wrap items-center gap-2">
                {localized.sizes.map((size) => {
                  const active = currentSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className="min-w-[44px] h-10 px-3 text-xs font-semibold border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? config.accentColor : palette.surface,
                        borderColor: active ? config.accentColor : palette.border,
                        color: active ? '#FFFFFF' : palette.text,
                        borderRadius: radius,
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t flex items-center gap-3" style={{ borderColor: palette.border }}>
            <div
              className="flex items-center border h-11"
              style={{ borderColor: palette.border, borderRadius: radius }}
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label={t.decreaseQtyAria}
                className="px-3 h-full hover:opacity-70 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-sm font-mono tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label={t.increaseQtyAria}
                className="px-3 h-full hover:opacity-70 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={localized.stock <= 0}
              onClick={handleAdd}
              className="flex-1 h-11 px-5 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40"
              style={{
                backgroundColor: config.accentColor,
                borderRadius: radius,
              }}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t.addedToBag}</span>
                </>
              ) : (
                <span>
                  {t.addToBag} ·{' '}
                  <span dir="ltr">{formatCurrency(localized.price * quantity, language)}</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
