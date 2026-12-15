import React, { useState } from 'react';
import { PackageCheck, Search, X } from 'lucide-react';
import {
  DEFAULT_LANGUAGE,
  getUiStrings,
  translateOrderStatus,
} from '../i18n/translations';
import { lookupOrderStatus } from '../services/storeService';
import {
  AppLanguage,
  Order,
  OrderStatus,
  OrderStatusRecord,
  StoreConfig,
} from '../types/store';
import { formatCurrency } from '../utils/storeLogic';
import { getHeadingFontFamily, getRadiusValue, ThemePalette } from '../utils/themeTokens';

interface TrackOrderModalProps {
  open: boolean;
  initialOrderCode: string;
  recentOrders: Order[];
  config: StoreConfig;
  palette: ThemePalette;
  language?: AppLanguage;
  onClose: () => void;
}

const STEPS: OrderStatus[] = ['Pending', 'Preparing', 'Shipped', 'Delivered'];

export const TrackOrderModal: React.FC<TrackOrderModalProps> = ({
  open,
  initialOrderCode,
  recentOrders,
  config,
  palette,
  language = DEFAULT_LANGUAGE,
  onClose,
}) => {
  const [codeInput, setCodeInput] = useState(initialOrderCode);
  const [result, setResult] = useState<OrderStatusRecord | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (open && initialOrderCode) {
      setCodeInput(initialOrderCode);
      void handleLookup(initialOrderCode);
    }
  }, [open, initialOrderCode]);

  if (!open) return null;

  const t = getUiStrings(language);
  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);

  async function handleLookup(code: string) {
    if (!code.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const found = await lookupOrderStatus(code);
      setResult(found);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleLookup(codeInput);
  };

  const activeIdx = result ? STEPS.indexOf(result.status) : -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.trackOrderDialogAria}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg border p-6 sm:p-8 space-y-6 shadow-2xl"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          color: palette.text,
          borderRadius: radius,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5" style={{ color: config.accentColor }} />
            <h2 className="text-xl font-bold" style={{ fontFamily: headingFont }}>
              {t.trackOrderTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeTrackerAria}
            className="p-1.5 hover:opacity-70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: palette.muted }}
            />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={t.orderCodePlaceholder}
              aria-label={t.orderCodeAria}
              className="w-full ps-9 pe-3 py-2.5 text-sm border outline-none font-mono uppercase"
              style={{
                backgroundColor: palette.bg,
                borderColor: palette.border,
                borderRadius: radius,
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            style={{ backgroundColor: config.accentColor, borderRadius: radius }}
          >
            {loading ? t.checkingBtn : t.trackBtn}
          </button>
        </form>

        {recentOrders.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium" style={{ color: palette.muted }}>
              {t.recentOrders}
            </p>
            <div className="flex flex-wrap gap-2">
              {recentOrders.slice(0, 4).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setCodeInput(o.orderCode);
                    void handleLookup(o.orderCode);
                  }}
                  className="px-3 py-1.5 text-xs font-mono border cursor-pointer hover:opacity-80"
                  dir="ltr"
                  style={{
                    backgroundColor: palette.subtleSurface,
                    borderColor: palette.border,
                    borderRadius: radius,
                  }}
                >
                  {o.orderCode}
                </button>
              ))}
            </div>
          </div>
        )}

        {searched && !loading && (
          result ? (
            <div
              className="border p-5 space-y-5"
              style={{
                backgroundColor: palette.subtleSurface,
                borderColor: palette.border,
                borderRadius: radius,
              }}
            >
              <div className="flex items-center justify-between text-sm">
                <div>
                  <span className="text-xs block" style={{ color: palette.muted }}>
                    {t.orderCode}
                  </span>
                  <span className="font-mono font-semibold" dir="ltr">
                    {result.orderCode}
                  </span>
                </div>
                <div className="text-end">
                  <span className="text-xs block" style={{ color: palette.muted }}>
                    {t.itemsCount(result.itemCount)}
                  </span>
                  <span className="font-mono font-semibold tabular-nums" dir="ltr">
                    {formatCurrency(result.total, language)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-2">
                {STEPS.map((stepName, idx) => {
                  const done = idx <= activeIdx;
                  return (
                    <div key={stepName} className="space-y-1.5">
                      <div
                        className="h-1.5 w-full"
                        style={{
                          backgroundColor: done ? config.accentColor : palette.border,
                          borderRadius: radius,
                        }}
                      />
                      <span
                        className="text-[11px] font-medium block"
                        style={{ color: done ? palette.text : palette.muted }}
                      >
                        {translateOrderStatus(stepName, language)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-sm" style={{ color: palette.muted }}>
              {t.noOrderFound}
            </p>
          )
        )}
      </div>
    </div>
  );
};
