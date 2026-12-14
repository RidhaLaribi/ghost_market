import React, { useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { StoreConfig } from '../types/store';
import {
  getHeadingFontFamily,
  getRadiusValue,
  getReadableAccent,
  ThemePalette,
} from '../utils/themeTokens';

interface StoreHeaderProps {
  config: StoreConfig;
  palette: ThemePalette;
  cartCount: number;
  isAdmin: boolean;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenAdmin: () => void;
  onNavigateSection: (sectionType: string) => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({
  config,
  palette,
  cartCount,
  isAdmin,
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
          <p className="text-center pr-6 truncate max-w-4xl">{config.promoText}</p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 opacity-75 hover:opacity-100 transition-opacity"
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
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 -ml-2 rounded hover:opacity-75 transition-opacity"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
              style={{ fontFamily: headingFont }}
            >
              {config.brandName}
            </a>
          </div>

          {/* Zone 2: 4 concise single-line nav links */}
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
              Shop Tees
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('craft')}
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
              style={{ color: palette.muted }}
            >
              Craft
            </button>
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
              style={{ color: palette.muted }}
            >
              Track Order
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-opacity cursor-pointer"
                style={{ color: readableAccent }}
              >
                Admin Studio
              </button>
            )}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Bag Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={palette.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={palette.isDark ? 'Light mode' : 'Dark mode'}
              className="p-2 border transition-opacity hover:opacity-80 cursor-pointer shrink-0"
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
              aria-label={`Open shopping bag, ${cartCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: config.accentColor,
                borderRadius: radius,
              }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Bag ({cartCount})</span>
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
              className="text-left py-2"
            >
              Shop Tees
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateSection('craft');
              }}
              className="text-left py-2"
              style={{ color: palette.muted }}
            >
              Craft
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTrackOrder();
              }}
              className="text-left py-2"
              style={{ color: palette.muted }}
            >
              Track Order
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="text-left py-2 font-semibold"
                style={{ color: readableAccent }}
              >
                Admin Studio
              </button>
            )}
          </nav>
        )}
      </header>
    </>
  );
};
