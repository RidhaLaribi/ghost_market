import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Product, StoreConfig, StoreSection } from '../types/store';
import { filterAndSortProducts, formatCurrency, SortOption } from '../utils/storeLogic';
import {
  getAspectClass,
  getGridColumnsClass,
  getHeadingFontFamily,
  getRadiusValue,
  getReadableAccent,
  ThemePalette,
} from '../utils/themeTokens';
import { ResilientImage } from './ResilientImage';

interface StorefrontViewProps {
  config: StoreConfig;
  products: Product[];
  palette: ThemePalette;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenAdmin?: () => void;
  inspectorMode?: boolean;
  selectedSectionId?: string | null;
  onInspectSection?: (sectionId: string) => void;
}

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  config,
  products,
  palette,
  onSelectProduct,
  onQuickAdd,
  onOpenAdmin,
  inspectorMode = false,
  selectedSectionId = null,
  onInspectSection,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>('featured');

  const headingFont = getHeadingFontFamily(config.headingFont);
  const radius = getRadiusValue(config.borderRadius);
  const aspectClass = getAspectClass(config.cardAspect);
  const gridClass = getGridColumnsClass(config.gridColumns);
  const readableAccent = getReadableAccent(config.accentColor, palette.isDark);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, selectedCategory, searchQuery, sortOption),
    [products, selectedCategory, searchQuery, sortOption],
  );

  const scrollToCatalog = () => {
    const el = document.getElementById('section-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const renderSection = (section: StoreSection) => {
    const isSelected = inspectorMode && selectedSectionId === section.id;
    const inspectWrapperProps = inspectorMode
      ? {
          onClick: () => onInspectSection?.(section.id),
          style: {
            outline: isSelected ? `2px solid ${config.accentColor}` : '1px dashed transparent',
            outlineOffset: '-2px',
          },
          className: 'relative cursor-pointer transition-all hover:opacity-95',
        }
      : { className: 'relative' };

    if (section.type === 'hero') {
      if (section.layout === 'centered') {
        return (
          <section
            key={section.id}
            id="section-hero"
            {...inspectWrapperProps}
          >
            <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-12">
              <div
                className="relative overflow-hidden min-h-[460px] lg:min-h-[540px] flex items-end"
                style={{ borderRadius: radius }}
              >
                <ResilientImage
                  src={section.imageUrl}
                  alt={section.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                <div className="relative z-10 p-8 sm:p-12 max-w-2xl text-white space-y-4">
                  {(section.secondaryTitle || section.secondaryBody) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-white/80 tracking-wide">
                      {section.secondaryTitle && <span>{section.secondaryTitle}</span>}
                      {section.secondaryTitle && section.secondaryBody && (
                        <span aria-hidden="true">·</span>
                      )}
                      {section.secondaryBody && <span>{section.secondaryBody}</span>}
                    </div>
                  )}
                  <h1
                    className="text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight balance-text"
                    style={{ fontFamily: headingFont }}
                  >
                    {section.title}
                  </h1>
                  <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
                    {section.subtitle}
                  </p>
                  {section.ctaLabel && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          if (inspectorMode) return;
                          e.stopPropagation();
                          scrollToCatalog();
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 cursor-pointer"
                        style={{
                          backgroundColor: config.accentColor,
                          borderRadius: radius,
                        }}
                      >
                        <span>{section.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      }

      const isReverse = section.layout === 'reverse';
      return (
        <section
          key={section.id}
          id="section-hero"
          {...inspectWrapperProps}
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 pb-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div
                className={`lg:col-span-5 flex flex-col justify-center space-y-5 ${
                  isReverse ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                {(section.secondaryTitle || section.secondaryBody) && (
                  <p
                    className="text-xs tracking-wide leading-relaxed"
                    style={{ color: palette.muted }}
                  >
                    {section.secondaryTitle}
                    {section.secondaryTitle && section.secondaryBody ? ' · ' : ''}
                    {section.secondaryBody}
                  </p>
                )}

                <h1
                  className="font-bold leading-[1.08] tracking-tight balance-text"
                  style={{
                    fontFamily: headingFont,
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                    color: palette.text,
                  }}
                >
                  {section.title}
                </h1>

                <p
                  className="text-base sm:text-lg leading-relaxed max-w-lg"
                  style={{ color: palette.muted }}
                >
                  {section.subtitle}
                </p>

                {section.ctaLabel && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        if (inspectorMode) return;
                        e.stopPropagation();
                        scrollToCatalog();
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                      style={{
                        backgroundColor: config.accentColor,
                        borderRadius: radius,
                      }}
                    >
                      <span>{section.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div
                className={`lg:col-span-7 overflow-hidden min-h-[320px] lg:min-h-[480px] ${
                  isReverse ? 'lg:order-1' : 'lg:order-2'
                }`}
                style={{
                  borderRadius: radius,
                  backgroundColor: palette.subtleSurface,
                }}
              >
                <ResilientImage
                  src={section.imageUrl}
                  alt={section.title}
                  className="w-full h-full object-cover aspect-[16/9] lg:aspect-auto"
                />
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (section.type === 'catalog') {
      return (
        <section
          key={section.id}
          id="section-catalog"
          {...inspectWrapperProps}
        >
          <div
            className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 border-t"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div className="space-y-2 max-w-xl">
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-tight balance-text"
                  style={{ fontFamily: headingFont, color: palette.text }}
                >
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-sm sm:text-base" style={{ color: palette.muted }}>
                    {section.subtitle}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: palette.muted }}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tees or GSM..."
                    aria-label="Search T-shirts"
                    className="pl-9 pr-3 py-2 text-sm border outline-none w-44 sm:w-52"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                      color: palette.text,
                      borderRadius: radius,
                    }}
                  />
                </div>

                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  aria-label="Sort T-shirts"
                  className="px-3 py-2 text-sm border outline-none cursor-pointer shrink-0"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.text,
                    borderRadius: radius,
                  }}
                >
                  <option value="featured">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category filter tabs */}
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 mb-8 w-fit"
              style={{
                backgroundColor: palette.subtleSurface,
                borderRadius: radius,
              }}
              role="tablist"
              aria-label="T-shirt categories"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory(cat);
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? palette.surface : 'transparent',
                      color: active ? palette.text : palette.muted,
                      borderRadius: radius,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {filteredProducts.length === 0 ? (
              <div
                className="border p-12 text-center space-y-3"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  borderRadius: radius,
                }}
              >
                <p className="text-base font-medium" style={{ color: palette.text }}>
                  No T-shirts match that filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  style={{
                    backgroundColor: config.accentColor,
                    borderRadius: radius,
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className={`grid ${gridClass} gap-6 sm:gap-8`}>
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    data-testid="product-card"
                    className="group flex flex-col border transition-transform duration-200 hover:-translate-y-0.5 overflow-hidden"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                      borderRadius: radius,
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        if (inspectorMode) return;
                        e.stopPropagation();
                        onSelectProduct(product);
                      }}
                      aria-label={`Inspect ${product.title}`}
                      className={`w-full overflow-hidden text-left cursor-pointer ${aspectClass}`}
                      style={{ backgroundColor: palette.subtleSurface }}
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className="flex items-center gap-1.5 text-xs min-w-0 truncate"
                            style={{ color: palette.muted }}
                          >
                            <span>{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.fabricWeight}</span>
                            {product.badge && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span style={{ color: readableAccent }}>{product.badge}</span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0" aria-label="Available colors">
                            {product.colors.slice(0, 4).map((color) => (
                              <span
                                key={color.name}
                                title={color.name}
                                className="w-3 h-3 rounded-full border"
                                style={{
                                  backgroundColor: color.hex,
                                  borderColor: palette.isDark
                                    ? 'rgba(255, 255, 255, 0.28)'
                                    : 'rgba(20, 20, 19, 0.16)',
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            if (inspectorMode) return;
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          className="text-left text-base font-semibold leading-snug hover:underline underline-offset-2 cursor-pointer block"
                          style={{ color: palette.text }}
                        >
                          {product.title}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: palette.border }}>
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span
                            className="text-[15px] font-semibold tabular-nums font-mono"
                            style={{ color: palette.text }}
                          >
                            {formatCurrency(product.price)}
                          </span>
                          {product.compareAtPrice > product.price && (
                            <span
                              className="text-xs line-through tabular-nums font-mono"
                              style={{ color: palette.muted }}
                            >
                              {formatCurrency(product.compareAtPrice)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            if (inspectorMode) return;
                            e.stopPropagation();
                            onQuickAdd(product);
                          }}
                          aria-label={`Add ${product.title} to bag`}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
                          style={{
                            backgroundColor: config.accentColor,
                            borderRadius: radius,
                          }}
                        >
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    if (section.type === 'craft' || section.type === 'banner') {
      const isReverse = section.layout === 'reverse';
      const isCentered = section.layout === 'centered';
      return (
        <section
          key={section.id}
          id={`section-${section.type}`}
          {...inspectWrapperProps}
        >
          <div
            className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 border-t"
            style={{ borderColor: palette.border }}
          >
            {isCentered ? (
              <div
                className="relative overflow-hidden min-h-[340px] flex items-center"
                style={{ borderRadius: radius }}
              >
                <ResilientImage
                  src={section.imageUrl}
                  alt={section.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
                <div className="relative z-10 p-8 sm:p-12 max-w-xl text-white space-y-4">
                  {(section.secondaryTitle || section.secondaryBody) && (
                    <div className="flex items-center gap-2 text-xs text-white/80">
                      {section.secondaryTitle && <span>{section.secondaryTitle}</span>}
                      {section.secondaryTitle && section.secondaryBody && (
                        <span aria-hidden="true">·</span>
                      )}
                      {section.secondaryBody && <span>{section.secondaryBody}</span>}
                    </div>
                  )}
                  <h2
                    className="text-2xl sm:text-4xl font-bold tracking-tight balance-text"
                    style={{ fontFamily: headingFont }}
                  >
                    {section.title}
                  </h2>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                    {section.subtitle}
                  </p>
                  {section.ctaLabel && (
                    <button
                      type="button"
                      onClick={(e) => {
                        if (inspectorMode) return;
                        e.stopPropagation();
                        scrollToCatalog();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                      style={{
                        backgroundColor: config.accentColor,
                        borderRadius: radius,
                      }}
                    >
                      <span>{section.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div
                  className={`lg:col-span-6 overflow-hidden min-h-[280px] lg:min-h-[380px] ${
                    isReverse ? 'lg:order-2' : 'lg:order-1'
                  }`}
                  style={{
                    borderRadius: radius,
                    backgroundColor: palette.subtleSurface,
                  }}
                >
                  <ResilientImage
                    src={section.imageUrl}
                    alt={section.title}
                    className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                  />
                </div>

                <div
                  className={`lg:col-span-6 flex flex-col justify-center space-y-4 ${
                    isReverse ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  {(section.secondaryTitle || section.secondaryBody) && (
                    <div
                      className="flex items-center gap-2 text-xs"
                      style={{ color: palette.muted }}
                    >
                      {section.secondaryTitle && <span>{section.secondaryTitle}</span>}
                      {section.secondaryTitle && section.secondaryBody && (
                        <span aria-hidden="true">·</span>
                      )}
                      {section.secondaryBody && <span>{section.secondaryBody}</span>}
                    </div>
                  )}
                  <h2
                    className="text-2xl sm:text-3xl font-bold tracking-tight balance-text"
                    style={{ fontFamily: headingFont, color: palette.text }}
                  >
                    {section.title}
                  </h2>
                  <p
                    className="text-base leading-relaxed max-w-lg"
                    style={{ color: palette.muted }}
                  >
                    {section.subtitle}
                  </p>
                  {section.ctaLabel && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          if (inspectorMode) return;
                          e.stopPropagation();
                          scrollToCatalog();
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border transition-colors cursor-pointer"
                        style={{
                          borderColor: palette.border,
                          color: palette.text,
                          backgroundColor: palette.surface,
                          borderRadius: radius,
                        }}
                      >
                        <span>{section.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    // Pillars section
    return (
      <section
        key={section.id}
        id={`section-${section.id}`}
        {...inspectWrapperProps}
      >
        <div
          className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 border-t"
          style={{ borderColor: palette.border }}
        >
          <div className="max-w-xl mb-10 space-y-2">
            <h2
              className="text-2xl sm:text-3xl font-bold tracking-tight balance-text"
              style={{ fontFamily: headingFont, color: palette.text }}
            >
              {section.title}
            </h2>
            {section.subtitle && (
              <p className="text-sm sm:text-base" style={{ color: palette.muted }}>
                {section.subtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {(section.items || []).map((item, idx) => (
              <div
                key={`${section.id}-item-${idx}`}
                className="p-6 border space-y-2"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  borderRadius: radius,
                }}
              >
                <div
                  className="text-xs font-mono tabular-nums"
                  style={{ color: readableAccent }}
                >
                  0{idx + 1}.
                </div>
                <h3 className="text-base font-semibold" style={{ color: palette.text }}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  return (
    <main>
      {config.sections
        .filter((s) => s.enabled)
        .map((section) => renderSection(section))}

      <footer
        className="border-t mt-8"
        style={{
          borderColor: palette.border,
          backgroundColor: palette.surface,
          color: palette.muted,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm" style={{ color: palette.text }}>
              {config.brandName}
            </p>
            <p>{config.footerNote}</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="tabular-nums">
              © {new Date().getFullYear()} {config.brandName}
            </p>
            {!inspectorMode && onOpenAdmin && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAdmin();
                }}
                className="hover:underline underline-offset-4 cursor-pointer"
                style={{ color: palette.muted }}
              >
                Admin
              </a>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
};
