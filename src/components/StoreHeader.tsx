import React, { useState } from 'react';
import { Globe, Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { getUiStrings, LANGUAGE_OPTIONS } from '../i18n/translations';
import { AppLanguage, StoreConfig } from '../types/store';
import {
  getHeadingFontFamily,
  getRadiusValue,
  getReadableAccent,
  ThemePalette,
} from '../utils/themeTokens';

interface StoreHeaderProps {
  config: StoreConfig;
  palette: ThemePalette;
  language: AppLanguage;
  cartCount: number;
  isAdmin: boolean;
  onChangeLanguage: (lang: AppLanguage) => void;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenAdmin: () => void;
  onNavigateSection: (sectionType: string) => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({
  config,
  palette,
  language,
  cartCount,
  isAdmin,
  onChangeLanguage,
  onToggleTheme,
  onOpenCart,
  onOpenTrackOrder,
  onOpenAdmin,
  onNavigateSection,
}) => {
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);
  const readableAccent = getReadableAccent(config.accentColor, palette.isDark);
  const t = getUiStrings(language);

  return (
    <>
      {config.promoEnabled && config.promoText.trim() && !promoDismissed && (
        <div
          className="w-full px-4 py-2 text-xs font-medium flex items-center justify-center relative border-b"
          style={{
            backgroundColor: palette.isDark ? '#16181C' : '#141413',
            borderColor: palette.isDark ? palette.border : 'transparent',
            color: '#F7F7F5',
          }}
        >
          <p className="text-center pe-6 truncate max-w-4xl">{config.promoText}</p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label={t.dismissAnnouncement}
            className="absolute end-3 top-1/2 -translate-y-1/2 p-1 opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: palette.isDark
            ? 'rgba(14, 15, 17, 0.90)'
            : 'rgba(255, 255, 255, 0.92)',
          borderColor: palette.border,
          color: palette.text,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-3 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? t.closeMenuAria : t.openMenuAria}
              className="md:hidden p-1.5 sm:p-2 -ms-1.5 sm:-ms-2 rounded hover:opacity-75 transition-opacity cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
              style={{ fontFamily: headingFont }}
            >
              {config.brandName}
            </a>
          </div>

          {/* Zone 2: Primary nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => onNavigateSection('catalog')}
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
              style={{ color: palette.text }}
            >
              {t.shopTees}
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('craft')}
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
              style={{ color: palette.muted }}
            >
              {t.craft}
            </button>
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
              style={{ color: palette.muted }}
            >
              {t.trackOrder}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
                style={{ color: readableAccent }}
              >
                {t.adminStudio}
              </button>
            )}
          </nav>

          {/* Zone 3: Language Switcher + Theme Toggle + Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="inline-flex items-center border px-1.5 sm:px-2 py-1.5 gap-1 sm:gap-1.5"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.text,
                borderRadius: radius,
              }}
            >
              <Globe
                className="hidden sm:block w-3.5 h-3.5 shrink-0"
                style={{ color: palette.muted }}
                aria-hidden="true"
              />
              <select
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
                aria-label={t.languageLabel}
                className="bg-transparent text-xs font-medium outline-none cursor-pointer"
                style={{ color: palette.text }}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    style={{
                      backgroundColor: palette.surface,
                      color: palette.text,
                    }}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={palette.isDark ? t.switchToLight : t.switchToDark}
              title={palette.isDark ? t.switchToLight : t.switchToDark}
              className="p-1.5 sm:p-2 border transition-opacity hover:opacity-80 cursor-pointer shrink-0"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.text,
                borderRadius: radius,
              }}
            >
              {palette.isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t.openBagAria(cartCount)}
              className="inline-flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: config.accentColor,
                borderRadius: radius,
              }}
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="tabular-nums">{t.bagLabel(cartCount)}</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t px-4 py-4 flex flex-col gap-3 text-sm font-medium"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.border,
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateSection('catalog');
              }}
              className="text-start py-2 cursor-pointer"
            >
              {t.shopTees}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateSection('craft');
              }}
              className="text-start py-2 cursor-pointer"
              style={{ color: palette.muted }}
            >
              {t.craft}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTrackOrder();
              }}
              className="text-start py-2 cursor-pointer"
              style={{ color: palette.muted }}
            >
              {t.trackOrder}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="text-start py-2 font-semibold cursor-pointer"
                style={{ color: readableAccent }}
              >
                {t.adminStudio}
              </button>
            )}
          </nav>
        )}
      </header>
    </>
  );
};
