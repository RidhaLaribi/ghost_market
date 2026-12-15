import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CloudUpload,
  Copy,
  Eye,
  EyeOff,
  Globe,
  LogIn,
  LogOut,
  Monitor,
  Plus,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  DEFAULT_LANGUAGE,
  getFieldEditState,
  getInheritedSourceLanguage,
  isRtlLanguage,
  LANGUAGE_OPTIONS,
  localizeConfig,
  localizeProduct,
  localizeSection,
} from '../i18n/translations';
import { ADMIN_EMAIL } from '../lib/firebase';
import {
  AdminAccessEntry,
  AppLanguage,
  BorderRadius,
  CardAspect,
  HeadingFont,
  Order,
  OrderStatus,
  Product,
  ProductTranslation,
  SectionLayout,
  SectionType,
  StoreConfig,
  StoreConfigTranslation,
  StoreSection,
  StoreSectionTranslation,
  SurfaceMode,
} from '../types/store';
import {
  createCustomSection,
  formatCurrency,
  moveSection,
  normalizeAdminEmail,
  toggleSectionVisibility,
  validateAdminEmailInput,
} from '../utils/storeLogic';
import { getThemePalette } from '../utils/themeTokens';
import { ImagePickerControl } from './ImagePickerControl';
import { ResilientImage } from './ResilientImage';
import { StorefrontView } from './StorefrontView';

interface AdminStudioProps {
  config: StoreConfig;
  products: Product[];
  orders: Order[];
  adminEntries: AdminAccessEntry[];
  currentUser: { uid: string; email: string | null; emailVerified: boolean } | null;
  isAdmin: boolean;
  hasUnsavedChanges: boolean;
  publishing: boolean;
  publishStatus: { type: 'success' | 'error'; message: string } | null;
  onUpdateConfig: (next: StoreConfig) => void;
  onUpdateProducts: (next: Product[], deletedId?: string) => void;
  onUpdateOrderStatus: (order: Order, nextStatus: OrderStatus) => Promise<void>;
  onAddAdminEmail: (email: string) => Promise<void>;
  onRemoveAdminEntry: (entry: AdminAccessEntry) => Promise<void>;
  onPublishCloud: () => Promise<void>;
  onResetDefaults: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCloseStudio: () => void;
}

type AdminTab = 'structure' | 'products' | 'design' | 'orders' | 'admins';

const ACCENT_PRESETS = [
  { label: 'Cobalt', hex: '#2563EB' },
  { label: 'Crimson', hex: '#B83B24' },
  { label: 'Forest', hex: '#15803D' },
  { label: 'Ink', hex: '#18181B' },
  { label: 'Amber', hex: '#B45309' },
];

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const AdminStudio: React.FC<AdminStudioProps> = ({
  config,
  products,
  orders,
  adminEntries,
  currentUser,
  isAdmin,
  hasUnsavedChanges,
  publishing,
  publishStatus,
  onUpdateConfig,
  onUpdateProducts,
  onUpdateOrderStatus,
  onAddAdminEmail,
  onRemoveAdminEntry,
  onPublishCloud,
  onResetDefaults,
  onSignInGoogle,
  onSignOut,
  onCloseStudio,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('structure');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    config.sections[0]?.id || '',
  );
  const [editingProductId, setEditingProductId] = useState<string | null>(
    products[0]?.id || null,
  );
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [confirmReset, setConfirmReset] = useState(false);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#1E1F22');
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmRemoveAdminKey, setConfirmRemoveAdminKey] = useState<string | null>(null);
  const [adminEditLang, setAdminEditLang] = useState<AppLanguage>(DEFAULT_LANGUAGE);

  const previewPalette = getThemePalette(config.surfaceMode);
  const editingProduct = products.find((p) => p.id === editingProductId) || null;
  const selectedSection = config.sections.find((s) => s.id === selectedSectionId) || null;
  const editDir = isRtlLanguage(adminEditLang) ? 'rtl' : 'ltr';
  const localizedConfigForPreview = localizeConfig(config, adminEditLang);
  const localizedSelectedSection = selectedSection
    ? localizeSection(selectedSection, adminEditLang)
    : null;
  const localizedEditingProduct = editingProduct
    ? localizeProduct(editingProduct, adminEditLang)
    : null;

  const getLangName = (code: AppLanguage) =>
    LANGUAGE_OPTIONS.find((opt) => opt.code === code)?.label || code.toUpperCase();

  const renderFieldStatus = (
    translations: Partial<Record<AppLanguage, Record<string, unknown>>> | undefined,
    field: string,
  ) => {
    const state = getFieldEditState(translations, adminEditLang, field);
    if (state === 'inherited') {
      const src = getInheritedSourceLanguage(translations, adminEditLang, field);
      return (
        <span className="text-[10px] font-normal text-blue-700">
          {src ? `From ${getLangName(src)}` : 'Shared'}
        </span>
      );
    }
    if (state === 'edited') {
      const otherEdited = LANGUAGE_OPTIONS.some(
        (opt) => opt.code !== adminEditLang && translations?.[opt.code]?.[field] !== undefined,
      );
      return (
        <span className="text-[10px] font-normal text-neutral-500">
          {otherEdited ? 'Custom' : 'Shown in all languages'}
        </span>
      );
    }
    return null;
  };

  const handleSubmitNewAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const existingEmails = adminEntries.map((entry) => entry.email);
    const validationError = validateAdminEmailInput(
      adminEmailInput,
      ADMIN_EMAIL,
      existingEmails,
    );
    if (validationError) {
      setAdminFeedback({ type: 'error', message: validationError });
      return;
    }

    const normalized = normalizeAdminEmail(adminEmailInput);
    setAdminSubmitting(true);
    setAdminFeedback(null);
    try {
      await onAddAdminEmail(normalized);
      setAdminEmailInput('');
      setAdminFeedback({
        type: 'success',
        message: `${normalized} added. They can now sign in at /admin with Google.`,
      });
    } catch {
      setAdminFeedback({
        type: 'error',
        message: 'Could not save administrator. Check your connection and try again.',
      });
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleConfirmRemoveAdmin = async (entry: AdminAccessEntry) => {
    setAdminFeedback(null);
    try {
      await onRemoveAdminEntry(entry);
      setConfirmRemoveAdminKey(null);
      setAdminFeedback({
        type: 'success',
        message: `Removed administrator access for ${entry.email}.`,
      });
    } catch {
      setAdminFeedback({
        type: 'error',
        message: 'Could not remove administrator. Try again.',
      });
    }
  };

  const updateSection = (sectionId: string, patch: Partial<StoreSection>) => {
    onUpdateConfig({
      ...config,
      sections: config.sections.map((s) =>
        s.id === sectionId ? { ...s, ...patch } : s,
      ),
    });
  };

  const updateSectionTranslation = (
    sectionId: string,
    patch: Partial<StoreSectionTranslation>,
  ) => {
    onUpdateConfig({
      ...config,
      sections: config.sections.map((s) => {
        if (s.id !== sectionId) return s;
        return {
          ...s,
          translations: {
            ...(s.translations || {}),
            [adminEditLang]: {
              ...(s.translations?.[adminEditLang] || {}),
              ...patch,
            },
          },
        };
      }),
    });
  };

  const syncSectionToAllLanguages = (section: StoreSection) => {
    const current = localizeSection(section, adminEditLang);
    const syncedEntry: StoreSectionTranslation = {
      title: current.title,
      subtitle: current.subtitle,
      ctaLabel: current.ctaLabel,
      ...(current.secondaryTitle !== undefined
        ? { secondaryTitle: current.secondaryTitle }
        : {}),
      ...(current.secondaryBody !== undefined
        ? { secondaryBody: current.secondaryBody }
        : {}),
      ...(current.items ? { items: current.items } : {}),
    };
    updateSection(section.id, {
      translations: { [adminEditLang]: syncedEntry },
    });
  };

  const updateConfigTranslation = (patch: Partial<StoreConfigTranslation>) => {
    onUpdateConfig({
      ...config,
      translations: {
        ...(config.translations || {}),
        [adminEditLang]: {
          ...(config.translations?.[adminEditLang] || {}),
          ...patch,
        },
      },
    });
  };

  const handleAddSection = (type: SectionType) => {
    if (config.sections.length >= 10) return;
    const created = createCustomSection(type, config.sections.length);
    onUpdateConfig({
      ...config,
      sections: [...config.sections, created],
    });
    setSelectedSectionId(created.id);
  };

  const handleDeleteSection = (sectionId: string) => {
    if (config.sections.length <= 1) return;
    const remaining = config.sections.filter((s) => s.id !== sectionId);
    onUpdateConfig({ ...config, sections: remaining });
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(remaining[0]?.id || '');
    }
  };

  const handleCreateProduct = () => {
    const nextSort = products.reduce((max, p) => Math.max(max, p.sortOrder), 0) + 1;
    const newId = `tee-${Date.now().toString(36)}`;
    const newTee: Product = {
      id: newId,
      title: 'New Heavyweight Tee',
      category: 'Heavyweight',
      price: 5800,
      compareAtPrice: 0,
      fabricWeight: '280 GSM',
      fit: 'Relaxed Boxy',
      description: 'Combed organic cotton jersey with reinforced collar ribbing.',
      badge: 'New Drop',
      imageUrl: '/src/assets/images/tee_heavyweight_chalk_1797211226955.jpg',
      secondaryImageUrl: '/src/assets/images/hero_tee_editorial_1797211226415.jpg',
      colors: [{ name: 'Chalk White', hex: '#F3F2EE' }],
      sizes: ['S', 'M', 'L', 'XL'],
      stock: 25,
      featured: true,
      sortOrder: nextSort,
    };
    onUpdateProducts([...products, newTee]);
    setEditingProductId(newId);
    setActiveTab('products');
  };

  const handleDuplicateProduct = (product: Product) => {
    const newId = `${product.id}-copy-${Date.now().toString(36).slice(-4)}`;
    const copy: Product = {
      ...product,
      id: newId,
      title: `${product.title} (Copy)`,
      sortOrder: products.length + 1,
    };
    onUpdateProducts([...products, copy]);
    setEditingProductId(newId);
  };

  const handleDeleteProduct = (productId: string) => {
    const next = products.filter((p) => p.id !== productId);
    onUpdateProducts(next, productId);
    if (editingProductId === productId) {
      setEditingProductId(next[0]?.id || null);
    }
  };

  const updateProductField = (productId: string, patch: Partial<Product>) => {
    onUpdateProducts(
      products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
    );
  };

  const updateProductTranslation = (
    productId: string,
    patch: Partial<ProductTranslation>,
  ) => {
    onUpdateProducts(
      products.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          translations: {
            ...(p.translations || {}),
            [adminEditLang]: {
              ...(p.translations?.[adminEditLang] || {}),
              ...patch,
            },
          },
        };
      }),
    );
  };

  const syncProductToAllLanguages = (product: Product) => {
    const current = localizeProduct(product, adminEditLang);
    updateProductField(product.id, {
      translations: {
        [adminEditLang]: {
          title: current.title,
          badge: current.badge,
          fit: current.fit,
          description: current.description,
        },
      },
    });
  };

  const handleInspectFromPreview = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    setActiveTab('structure');
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-neutral-100 text-neutral-900">
      {/* Studio Top Bar */}
      <header className="h-14 px-4 sm:px-6 bg-white border-b border-neutral-200 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onCloseStudio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Store</span>
          </button>
          <span className="hidden sm:inline text-sm font-semibold text-neutral-900 truncate">
            Admin Storefront Builder
          </span>
        </div>

        {/* Preview viewport switcher */}
        <div className="hidden lg:flex items-center gap-1 p-1 bg-neutral-100 rounded-md">
          <button
            type="button"
            onClick={() => setPreviewDevice('desktop')}
            aria-label="Desktop preview"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
              previewDevice === 'desktop'
                ? 'bg-white text-neutral-900 shadow-xs'
                : 'text-neutral-600'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewDevice('mobile')}
            aria-label="Mobile preview"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
              previewDevice === 'mobile'
                ? 'bg-white text-neutral-900 shadow-xs'
                : 'text-neutral-600'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
        </div>

        {/* Cloud Auth & Publish */}
        <div className="flex items-center gap-2 shrink-0">
          {publishStatus && (
            <span
              className={`hidden md:inline-flex items-center gap-1 text-xs font-medium mr-1 ${
                publishStatus.type === 'error' ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {publishStatus.type === 'success' && <Check className="w-3.5 h-3.5" />}
              {publishStatus.message}
            </span>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              aria-label="Reset store to defaults"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 border border-neutral-200 rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-md cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1.5 text-xs text-neutral-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {currentUser ? (
            <>
              {isAdmin && (
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void onPublishCloud()}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 ${
                    hasUnsavedChanges
                      ? 'bg-blue-700 hover:bg-blue-800'
                      : 'bg-neutral-900 hover:bg-neutral-800'
                  }`}
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>{publishing ? 'Saving...' : 'Save & Submit'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void onSignOut()}
                aria-label="Sign out"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-md hover:bg-neutral-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Admin Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left Control Dock */}
        <aside className="w-full lg:w-[468px] shrink-0 bg-white border-r border-neutral-200 flex flex-col max-h-none lg:max-h-[calc(100vh-3.5rem)]">
          {/* Tabs */}
          <div className="p-3 border-b border-neutral-200">
            <div className="grid grid-cols-5 gap-1 p-1 bg-neutral-100 rounded-lg" role="tablist">
              {(
                [
                  { id: 'structure', label: 'Structure' },
                  { id: 'products', label: 'Products' },
                  { id: 'design', label: 'Design' },
                  { id: 'orders', label: `Orders (${orders.length})` },
                  { id: 'admins', label: `Admins (${1 + adminEntries.length})` },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1.5 text-[11px] sm:text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editing Language Bar */}
          {(activeTab === 'structure' ||
            activeTab === 'products' ||
            activeTab === 'design') && (
            <div className="px-3 py-2.5 border-b border-neutral-200 bg-neutral-50 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-700">
                  <Globe className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Editing Language</span>
                </span>
                <div
                  className="inline-flex p-0.5 bg-neutral-200/80 rounded-md"
                  role="group"
                  aria-label="Admin editing language"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = adminEditLang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAdminEditLang(opt.code)}
                        className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-[11px] text-neutral-500 leading-snug">
                Edit in one language to show it on all languages, or switch languages here to customize each one.
              </p>
            </div>
          )}

          {/* Tab Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {!isAdmin && (
              <div className="p-3 rounded-md border border-neutral-200 bg-neutral-50 text-xs text-neutral-600">
                Changes preview and save automatically in this browser. Sign in with your Admin Google account to publish updates to all visitors in the cloud.
              </div>
            )}

            {/* TAB 1: STRUCTURE */}
            {activeTab === 'structure' && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-neutral-900">Page Sections</h2>
                  <p className="text-xs text-neutral-500">
                    Reorder, hide, add, or click any section on the right preview to edit its content and imagery.
                  </p>
                </div>

                <div className="space-y-2">
                  {config.sections.map((sec, idx) => {
                    const isSelected = sec.id === selectedSectionId;
                    return (
                      <div
                        key={sec.id}
                        className={`border rounded-lg p-3 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedSectionId(sec.id)}
                            className="flex-1 text-left min-w-0 cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-neutral-900 truncate">
                              {sec.label || sec.title}
                            </div>
                            <div className="text-[11px] text-neutral-500">
                              {sec.type} · {sec.enabled ? 'Visible' : 'Hidden'}
                            </div>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                onUpdateConfig({
                                  ...config,
                                  sections: moveSection(config.sections, sec.id, 'up'),
                                })
                              }
                              aria-label={`Move ${sec.label} up`}
                              className="p-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === config.sections.length - 1}
                              onClick={() =>
                                onUpdateConfig({
                                  ...config,
                                  sections: moveSection(config.sections, sec.id, 'down'),
                                })
                              }
                              aria-label={`Move ${sec.label} down`}
                              className="p-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateConfig({
                                  ...config,
                                  sections: toggleSectionVisibility(config.sections, sec.id),
                                })
                              }
                              aria-label={sec.enabled ? `Hide ${sec.label}` : `Show ${sec.label}`}
                              className="p-1.5 rounded hover:bg-neutral-100 cursor-pointer"
                            >
                              {sec.enabled ? (
                                <Eye className="w-3.5 h-3.5 text-neutral-700" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5 text-neutral-400" />
                              )}
                            </button>
                            {sec.type !== 'hero' && sec.type !== 'catalog' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSection(sec.id)}
                                aria-label={`Delete ${sec.label}`}
                                className="p-1.5 rounded hover:bg-red-50 text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {isSelected && selectedSection && localizedSelectedSection && (
                          <div className="mt-4 pt-4 border-t border-neutral-200 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-neutral-600">
                                Content ({getLangName(adminEditLang)})
                              </span>
                              <button
                                type="button"
                                onClick={() => syncSectionToAllLanguages(selectedSection)}
                                className="text-[11px] font-medium text-blue-700 hover:underline cursor-pointer"
                              >
                                Apply {getLangName(adminEditLang)} to all languages
                              </button>
                            </div>

                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-neutral-700">
                                Section Label
                              </label>
                              <input
                                type="text"
                                value={selectedSection.label}
                                onChange={(e) =>
                                  updateSection(selectedSection.id, { label: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                              />
                            </div>

                            {selectedSection.type !== 'catalog' &&
                              selectedSection.type !== 'pillars' && (
                                <div className="space-y-1">
                                  <span className="block text-xs font-medium text-neutral-700">
                                    Layout Style
                                  </span>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {(
                                      [
                                        { id: 'split', label: 'Text Left' },
                                        { id: 'reverse', label: 'Image Left' },
                                        { id: 'centered', label: 'Full Banner' },
                                      ] as Array<{ id: SectionLayout; label: string }>
                                    ).map((opt) => (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() =>
                                          updateSection(selectedSection.id, { layout: opt.id })
                                        }
                                        className={`py-1.5 text-xs font-medium border rounded cursor-pointer ${
                                          selectedSection.layout === opt.id
                                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                                            : 'border-neutral-200 bg-white text-neutral-700'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <label className="block text-xs font-medium text-neutral-700">
                                  Headline
                                </label>
                                {renderFieldStatus(
                                  selectedSection.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                                  'title',
                                )}
                              </div>
                              <input
                                type="text"
                                dir={editDir}
                                value={localizedSelectedSection.title}
                                onChange={(e) =>
                                  updateSectionTranslation(selectedSection.id, {
                                    title: e.target.value,
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <label className="block text-xs font-medium text-neutral-700">
                                  Subtitle / Description
                                </label>
                                {renderFieldStatus(
                                  selectedSection.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                                  'subtitle',
                                )}
                              </div>
                              <textarea
                                rows={3}
                                dir={editDir}
                                value={localizedSelectedSection.subtitle}
                                onChange={(e) =>
                                  updateSectionTranslation(selectedSection.id, {
                                    subtitle: e.target.value,
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                              />
                            </div>

                            {selectedSection.type !== 'catalog' &&
                              selectedSection.type !== 'pillars' && (
                                <>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                      <label className="block text-xs font-medium text-neutral-700">
                                        Kicker Left
                                      </label>
                                      <input
                                        type="text"
                                        dir={editDir}
                                        value={localizedSelectedSection.secondaryTitle || ''}
                                        onChange={(e) =>
                                          updateSectionTranslation(selectedSection.id, {
                                            secondaryTitle: e.target.value,
                                          })
                                        }
                                        className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="block text-xs font-medium text-neutral-700">
                                        Kicker Right
                                      </label>
                                      <input
                                        type="text"
                                        dir={editDir}
                                        value={localizedSelectedSection.secondaryBody || ''}
                                        onChange={(e) =>
                                          updateSectionTranslation(selectedSection.id, {
                                            secondaryBody: e.target.value,
                                          })
                                        }
                                        className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <label className="block text-xs font-medium text-neutral-700">
                                        Button Label
                                      </label>
                                      {renderFieldStatus(
                                        selectedSection.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                                        'ctaLabel',
                                      )}
                                    </div>
                                    <input
                                      type="text"
                                      dir={editDir}
                                      value={localizedSelectedSection.ctaLabel}
                                      onChange={(e) =>
                                        updateSectionTranslation(selectedSection.id, {
                                          ctaLabel: e.target.value,
                                        })
                                      }
                                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                                    />
                                  </div>

                                  <ImagePickerControl
                                    label="Section Image"
                                    value={selectedSection.imageUrl}
                                    onChange={(nextUrl) =>
                                      updateSection(selectedSection.id, { imageUrl: nextUrl })
                                    }
                                  />
                                </>
                              )}

                            {selectedSection.type === 'pillars' &&
                              localizedSelectedSection.items && (
                                <div className="space-y-2.5 pt-1">
                                  <span className="block text-xs font-semibold text-neutral-700">
                                    Standard Cards
                                  </span>
                                  {localizedSelectedSection.items.map((item, itemIdx) => (
                                    <div
                                      key={itemIdx}
                                      className="p-2.5 border border-neutral-200 rounded bg-neutral-50 space-y-1.5"
                                    >
                                      <input
                                        type="text"
                                        dir={editDir}
                                        value={item.title}
                                        onChange={(e) => {
                                          const nextItems = [
                                            ...(localizedSelectedSection.items || []),
                                          ];
                                          nextItems[itemIdx] = {
                                            ...nextItems[itemIdx],
                                            title: e.target.value,
                                          };
                                          updateSectionTranslation(selectedSection.id, {
                                            items: nextItems,
                                          });
                                        }}
                                        className="w-full px-2 py-1 text-xs font-medium border border-neutral-300 rounded bg-white"
                                      />
                                      <input
                                        type="text"
                                        dir={editDir}
                                        value={item.detail}
                                        onChange={(e) => {
                                          const nextItems = [
                                            ...(localizedSelectedSection.items || []),
                                          ];
                                          nextItems[itemIdx] = {
                                            ...nextItems[itemIdx],
                                            detail: e.target.value,
                                          };
                                          updateSectionTranslation(selectedSection.id, {
                                            items: nextItems,
                                          });
                                        }}
                                        className="w-full px-2 py-1 text-xs border border-neutral-300 rounded bg-white"
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {config.sections.length < 10 && (
                  <div className="pt-2 border-t border-neutral-200 space-y-2">
                    <span className="block text-xs font-semibold text-neutral-700">
                      Add Page Section
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddSection('banner')}
                        className="inline-flex items-center justify-center gap-1 py-2 px-2 text-xs font-medium border border-neutral-200 rounded hover:bg-neutral-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Banner</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSection('craft')}
                        className="inline-flex items-center justify-center gap-1 py-2 px-2 text-xs font-medium border border-neutral-200 rounded hover:bg-neutral-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Story</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSection('pillars')}
                        className="inline-flex items-center justify-center gap-1 py-2 px-2 text-xs font-medium border border-neutral-200 rounded hover:bg-neutral-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Standards</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PRODUCTS */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">T-Shirt Catalog</h2>
                    <p className="text-xs text-neutral-500">
                      Add, edit, or swap product photos and prices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCreateProduct}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-neutral-900 text-white rounded-md hover:bg-neutral-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New T-Shirt</span>
                  </button>
                </div>

                {/* Product list selector */}
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {products.map((prod) => {
                    const selected = prod.id === editingProductId;
                    const localizedProd = localizeProduct(prod, adminEditLang);
                    return (
                      <div
                        key={prod.id}
                        className={`flex items-center gap-2.5 p-2 rounded-md border ${
                          selected
                            ? 'border-blue-600 bg-blue-50/40'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingProductId(prod.id)}
                          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-11 h-9 rounded overflow-hidden shrink-0 bg-neutral-100">
                            <ResilientImage
                              src={prod.imageUrl}
                              alt={localizedProd.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              dir={editDir}
                              className="text-xs font-semibold truncate text-neutral-900"
                            >
                              {localizedProd.title}
                            </p>
                            <p className="text-[11px] text-neutral-500 font-mono">
                              {formatCurrency(prod.price, adminEditLang)} · {prod.category}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateProduct(prod)}
                          aria-label={`Duplicate ${localizedProd.title}`}
                          className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id)}
                          aria-label={`Delete ${localizedProd.title}`}
                          className="p-1.5 rounded hover:bg-red-50 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Product Editor */}
                {editingProduct && localizedEditingProduct && (
                  <div className="pt-4 border-t border-neutral-200 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                        Editing Product ({getLangName(adminEditLang)})
                      </h3>
                      <button
                        type="button"
                        onClick={() => syncProductToAllLanguages(editingProduct)}
                        className="text-[11px] font-medium text-blue-700 hover:underline cursor-pointer"
                      >
                        Apply {getLangName(adminEditLang)} to all languages
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-medium text-neutral-700">Title</label>
                        {renderFieldStatus(
                          editingProduct.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                          'title',
                        )}
                      </div>
                      <input
                        type="text"
                        dir={editDir}
                        value={localizedEditingProduct.title}
                        onChange={(e) =>
                          updateProductTranslation(editingProduct.id, {
                            title: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-neutral-700">
                          Category
                        </label>
                        <input
                          type="text"
                          value={editingProduct.category}
                          onChange={(e) =>
                            updateProductField(editingProduct.id, { category: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <label className="block text-xs font-medium text-neutral-700">
                            Badge (optional)
                          </label>
                          {renderFieldStatus(
                            editingProduct.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                            'badge',
                          )}
                        </div>
                        <input
                          type="text"
                          dir={editDir}
                          value={localizedEditingProduct.badge}
                          onChange={(e) =>
                            updateProductTranslation(editingProduct.id, {
                              badge: e.target.value,
                            })
                          }
                          placeholder="e.g. Limited Run"
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-neutral-700">
                          Price (DA)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={100}
                          value={editingProduct.price}
                          onChange={(e) =>
                            updateProductField(editingProduct.id, {
                              price: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-neutral-700">
                          Compare (DA)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={editingProduct.compareAtPrice}
                          onChange={(e) =>
                            updateProductField(editingProduct.id, {
                              compareAtPrice: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-neutral-700">
                          Stock
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editingProduct.stock}
                          onChange={(e) =>
                            updateProductField(editingProduct.id, {
                              stock: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-neutral-700">
                          Fabric Weight
                        </label>
                        <input
                          type="text"
                          value={editingProduct.fabricWeight}
                          onChange={(e) =>
                            updateProductField(editingProduct.id, {
                              fabricWeight: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <label className="block text-xs font-medium text-neutral-700">Fit</label>
                          {renderFieldStatus(
                            editingProduct.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                            'fit',
                          )}
                        </div>
                        <input
                          type="text"
                          dir={editDir}
                          value={localizedEditingProduct.fit}
                          onChange={(e) =>
                            updateProductTranslation(editingProduct.id, {
                              fit: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-medium text-neutral-700">
                          Description
                        </label>
                        {renderFieldStatus(
                          editingProduct.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                          'description',
                        )}
                      </div>
                      <textarea
                        rows={2}
                        dir={editDir}
                        value={localizedEditingProduct.description}
                        onChange={(e) =>
                          updateProductTranslation(editingProduct.id, {
                            description: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                      />
                    </div>

                    <ImagePickerControl
                      label="Primary Photo"
                      value={editingProduct.imageUrl}
                      onChange={(url) =>
                        updateProductField(editingProduct.id, { imageUrl: url })
                      }
                    />

                    <ImagePickerControl
                      label="Alternate Angle Photo"
                      value={editingProduct.secondaryImageUrl}
                      onChange={(url) =>
                        updateProductField(editingProduct.id, { secondaryImageUrl: url })
                      }
                    />

                    {/* Sizes */}
                    <div className="space-y-1.5">
                      <span className="block text-xs font-medium text-neutral-700">
                        Available Sizes
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {ALL_SIZES.map((sz) => {
                          const active = editingProduct.sizes.includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => {
                                const nextSizes = active
                                  ? editingProduct.sizes.filter((s) => s !== sz)
                                  : [...editingProduct.sizes, sz];
                                if (nextSizes.length > 0) {
                                  updateProductField(editingProduct.id, { sizes: nextSizes });
                                }
                              }}
                              className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer ${
                                active
                                  ? 'bg-neutral-900 text-white border-neutral-900'
                                  : 'bg-white text-neutral-700 border-neutral-300'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Colors */}
                    <div className="space-y-2">
                      <span className="block text-xs font-medium text-neutral-700">
                        Color Swatches
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {editingProduct.colors.map((c, idx) => (
                          <div
                            key={`${c.name}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2 py-1 text-xs border border-neutral-200 rounded bg-neutral-50"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-neutral-300"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span>{c.name}</span>
                            {editingProduct.colors.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductField(editingProduct.id, {
                                    colors: editingProduct.colors.filter((_, i) => i !== idx),
                                  })
                                }
                                aria-label={`Remove color ${c.name}`}
                                className="text-neutral-400 hover:text-red-600 cursor-pointer ml-1"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={newColorHex}
                          onChange={(e) => setNewColorHex(e.target.value)}
                          aria-label="New color swatch hex"
                          className="w-8 h-8 p-0 border border-neutral-300 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={newColorName}
                          onChange={(e) => setNewColorName(e.target.value)}
                          placeholder="Color name (e.g. Sand)"
                          className="flex-1 px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newColorName.trim()) return;
                            updateProductField(editingProduct.id, {
                              colors: [
                                ...editingProduct.colors,
                                { name: newColorName.trim(), hex: newColorHex },
                              ].slice(0, 8),
                            });
                            setNewColorName('');
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold bg-neutral-900 text-white rounded cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: DESIGN & BRAND */}
            {activeTab === 'design' && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-neutral-900">Brand & Appearance</h2>
                  <p className="text-xs text-neutral-500">
                    Customize store identity, palette, typography, and catalog grid geometry.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label htmlFor="admin-brand-name" className="block text-xs font-medium text-neutral-700">
                      Brand Name
                    </label>
                    <input
                      id="admin-brand-name"
                      type="text"
                      value={config.brandName}
                      onChange={(e) =>
                        onUpdateConfig({ ...config, brandName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded bg-white"
                    />
                  </div>

                  <div className="p-3 border border-neutral-200 rounded-md space-y-2.5 bg-neutral-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-neutral-800">
                        Top Announcement Bar ({getLangName(adminEditLang)})
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={config.promoEnabled}
                        onClick={() =>
                          onUpdateConfig({ ...config, promoEnabled: !config.promoEnabled })
                        }
                        className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                          config.promoEnabled
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        {config.promoEnabled ? 'Enabled' : 'Hidden'}
                      </button>
                    </div>
                    <input
                      type="text"
                      dir={editDir}
                      value={localizedConfigForPreview.promoText}
                      onChange={(e) =>
                        updateConfigTranslation({ promoText: e.target.value })
                      }
                      placeholder="Announcement text..."
                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-neutral-700">
                      Storefront Surface Theme
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'charcoal', label: 'Charcoal Dark', swatch: '#0E0F11' },
                          { id: 'chalk', label: 'Chalk Light', swatch: '#F7F7F5' },
                          { id: 'paper', label: 'Warm Paper', swatch: '#FAF8F4' },
                          { id: 'slate', label: 'Soft Slate', swatch: '#F3F5F8' },
                        ] as Array<{ id: SurfaceMode; label: string; swatch: string }>
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            onUpdateConfig({ ...config, surfaceMode: mode.id })
                          }
                          className={`flex items-center gap-2 p-2 text-xs font-medium border rounded cursor-pointer ${
                            config.surfaceMode === mode.id
                              ? 'border-blue-600 bg-blue-50/40 text-blue-800'
                              : 'border-neutral-200 bg-white text-neutral-800'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-neutral-300 shrink-0"
                            style={{ backgroundColor: mode.swatch }}
                          />
                          <span>{mode.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-neutral-700">
                      Accent Color
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {ACCENT_PRESETS.map((preset) => (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() =>
                            onUpdateConfig({ ...config, accentColor: preset.hex })
                          }
                          aria-label={`Accent ${preset.label}`}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                            config.accentColor.toLowerCase() === preset.hex.toLowerCase()
                              ? 'border-neutral-900 scale-110'
                              : 'border-white'
                          }`}
                          style={{ backgroundColor: preset.hex }}
                        />
                      ))}
                      <input
                        type="color"
                        value={config.accentColor}
                        onChange={(e) =>
                          onUpdateConfig({ ...config, accentColor: e.target.value })
                        }
                        aria-label="Custom accent color"
                        className="w-8 h-7 p-0 border border-neutral-300 rounded cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="admin-font" className="block text-xs font-medium text-neutral-700">
                      Heading Typography
                    </label>
                    <select
                      id="admin-font"
                      value={config.headingFont}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          headingFont: e.target.value as HeadingFont,
                        })
                      }
                      className="w-full px-2.5 py-2 text-xs border border-neutral-300 rounded bg-white"
                    >
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans (Architectural)</option>
                      <option value="Playfair Display">Playfair Display (Editorial Serif)</option>
                      <option value="Oswald">Oswald (Athletic Condensed)</option>
                      <option value="Bricolage Grotesque">Bricolage Grotesque (Modern Studio)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-medium text-neutral-700">
                        Corner Style
                      </span>
                      <select
                        aria-label="Corner Style"
                        value={config.borderRadius}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...config,
                            borderRadius: e.target.value as BorderRadius,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                      >
                        <option value="sharp">Sharp (0px)</option>
                        <option value="subtle">Subtle (6px)</option>
                        <option value="soft">Soft (12px)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-medium text-neutral-700">
                        Catalog Grid
                      </span>
                      <select
                        aria-label="Catalog Grid Columns"
                        value={config.gridColumns}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...config,
                            gridColumns: Number(e.target.value) as 2 | 3 | 4,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                      >
                        <option value={2}>2 Columns</option>
                        <option value={3}>3 Columns</option>
                        <option value={4}>4 Columns</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-neutral-700">
                      Product Card Ratio
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['4:3', '3:4', '1:1'] as CardAspect[]).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() =>
                            onUpdateConfig({ ...config, cardAspect: ratio })
                          }
                          className={`py-1.5 text-xs font-medium border rounded cursor-pointer ${
                            config.cardAspect === ratio
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-neutral-200 bg-white text-neutral-700'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="admin-footer" className="block text-xs font-medium text-neutral-700">
                        Footer Note ({getLangName(adminEditLang)})
                      </label>
                      {renderFieldStatus(
                        config.translations as Partial<Record<AppLanguage, Record<string, unknown>>>,
                        'footerNote',
                      )}
                    </div>
                    <input
                      id="admin-footer"
                      type="text"
                      dir={editDir}
                      value={localizedConfigForPreview.footerNote}
                      onChange={(e) =>
                        updateConfigTranslation({ footerNote: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-neutral-900">Customer Orders</h2>
                  <p className="text-xs text-neutral-500">
                    Update fulfillment status as T-shirts are prepared and shipped.
                  </p>
                </div>

                {orders.length === 0 ? (
                  <div className="p-6 border border-neutral-200 rounded-md text-center text-xs text-neutral-500">
                    No orders placed yet. Orders from checkout will appear here.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-3.5 border border-neutral-200 rounded-lg bg-white space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-neutral-900">
                            {order.orderCode}
                          </span>
                          <span className="text-xs font-mono font-semibold tabular-nums">
                            {formatCurrency(order.total)}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-600 space-y-0.5">
                          <p className="font-medium text-neutral-800">{order.customerName}</p>
                          <p className="font-mono">{order.customerPhone}</p>
                          <p>
                            {order.wilayaCode} - {order.wilayaName}
                            {order.commune ? ` · ${order.commune}` : ''}
                          </p>
                          <p>
                            {order.deliveryType === 'stop_desk'
                              ? 'Stop Desk'
                              : 'Home Delivery'}
                            : {order.shippingAddress}
                          </p>
                        </div>
                        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-neutral-500">
                            {order.items.reduce((s, i) => s + i.quantity, 0)} items · COD
                          </span>
                          <select
                            aria-label={`Order status for ${order.orderCode}`}
                            value={order.status}
                            onChange={(e) =>
                              void onUpdateOrderStatus(order, e.target.value as OrderStatus)
                            }
                            className="px-2 py-1 text-xs font-medium border border-neutral-300 rounded bg-neutral-50"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: ADMINS */}
            {activeTab === 'admins' && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-neutral-900">Store Administrators</h2>
                  <p className="text-xs text-neutral-500">
                    Add Google email addresses to grant access to edit images, structure, products, and orders at /admin.
                  </p>
                </div>

                <form onSubmit={(e) => void handleSubmitNewAdmin(e)} className="space-y-2.5">
                  <label
                    htmlFor="add-admin-email"
                    className="block text-xs font-medium text-neutral-700"
                  >
                    Administrator Google Email
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="add-admin-email"
                      type="email"
                      value={adminEmailInput}
                      onChange={(e) => {
                        setAdminEmailInput(e.target.value);
                        if (adminFeedback) setAdminFeedback(null);
                      }}
                      placeholder="teammate@gmail.com"
                      className="flex-1 min-w-0 px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white"
                    />
                    <button
                      type="submit"
                      disabled={adminSubmitting || !adminEmailInput.trim()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{adminSubmitting ? 'Adding...' : 'Add Admin'}</span>
                    </button>
                  </div>
                </form>

                {adminFeedback && (
                  <div
                    role="status"
                    className={`p-3 rounded-md border text-xs ${
                      adminFeedback.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                  >
                    {adminFeedback.message}
                  </div>
                )}

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Active Admins ({1 + adminEntries.length})
                  </h3>

                  {/* Built-in primary owner */}
                  <div className="p-3 border border-neutral-200 rounded-lg bg-neutral-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                        <span className="text-xs font-semibold text-neutral-900 truncate">
                          {ADMIN_EMAIL}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        Primary Store Owner · Built-in access
                      </p>
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 shrink-0">
                      Owner
                    </span>
                  </div>

                  {/* Additional cloud admins */}
                  {adminEntries.map((entry) => {
                    const entryKey = `${entry.kind}:${entry.id}`;
                    const isSelf =
                      Boolean(currentUser?.email) &&
                      normalizeAdminEmail(entry.email) ===
                        normalizeAdminEmail(currentUser?.email || '');
                    const isConfirming = confirmRemoveAdminKey === entryKey;

                    return (
                      <div
                        key={entryKey}
                        className="p-3 border border-neutral-200 rounded-lg bg-white flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neutral-900 truncate">
                            {entry.email}
                          </p>
                          <p className="text-[11px] text-neutral-500 mt-0.5 truncate">
                            {entry.addedByEmail
                              ? `Added by ${entry.addedByEmail}`
                              : entry.kind === 'uid'
                                ? 'UID allowlist entry'
                                : 'Invited administrator'}
                          </p>
                        </div>

                        {isSelf ? (
                          <span className="text-[11px] font-mono text-neutral-500 shrink-0">
                            Current
                          </span>
                        ) : !isConfirming ? (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveAdminKey(entryKey)}
                            aria-label={`Remove admin ${entry.email}`}
                            className="p-1.5 rounded hover:bg-red-50 text-red-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleConfirmRemoveAdmin(entry)}
                              className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded cursor-pointer"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveAdminKey(null)}
                              className="px-1.5 py-1 text-[11px] text-neutral-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Submit & Publish Footer inside Editor */}
          {(activeTab === 'structure' ||
            activeTab === 'products' ||
            activeTab === 'design') && (
            <div className="sticky bottom-0 z-20 p-3.5 border-t border-neutral-200 bg-white space-y-2">
              {publishStatus ? (
                <div
                  role="status"
                  className={`text-xs font-medium flex items-center gap-1.5 ${
                    publishStatus.type === 'error' ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {publishStatus.type === 'success' && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{publishStatus.message}</span>
                </div>
              ) : hasUnsavedChanges ? (
                <p className="text-xs font-medium text-amber-700">
                  Draft changes — submit below so all visitors can see them.
                </p>
              ) : (
                <p className="text-xs text-neutral-500">
                  Storefront changes are live for all visitors.
                </p>
              )}

              {isAdmin ? (
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void onPublishCloud()}
                  className={`w-full py-2.5 px-4 text-xs font-semibold text-white rounded-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 ${
                    hasUnsavedChanges
                      ? 'bg-blue-700 hover:bg-blue-800'
                      : 'bg-neutral-900 hover:bg-neutral-800'
                  }`}
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>
                    {publishing
                      ? 'Saving & Submitting...'
                      : 'Save & Submit Changes'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignInGoogle()}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In as Admin to Submit Changes</span>
                </button>
              )}
            </div>
          )}
        </aside>

        {/* Right Live Storefront Preview */}
        <section
          aria-label="Live Storefront Preview"
          className="flex-1 overflow-y-auto p-4 sm:p-6 bg-neutral-200/70 flex justify-center"
        >
          <div
            dir={editDir}
            className={`transition-all duration-200 border border-neutral-300 shadow-lg overflow-hidden h-fit ${
              previewDevice === 'mobile' ? 'w-[390px]' : 'w-full max-w-[1140px]'
            }`}
            style={{
              backgroundColor: previewPalette.bg,
              color: previewPalette.text,
            }}
          >
            {/* Simulated storefront header bar inside preview */}
            {localizedConfigForPreview.promoEnabled &&
              localizedConfigForPreview.promoText.trim() && (
                <div
                  className="px-4 py-1.5 text-[11px] text-center font-medium truncate"
                  style={{
                    backgroundColor: previewPalette.isDark ? '#1F2125' : '#141413',
                    color: '#F7F7F5',
                  }}
                >
                  {localizedConfigForPreview.promoText}
                </div>
              )}
            <div
              className="px-6 h-14 border-b flex items-center justify-between"
              style={{
                backgroundColor: previewPalette.surface,
                borderColor: previewPalette.border,
              }}
            >
              <span className="font-bold text-base">{localizedConfigForPreview.brandName}</span>
              <span className="text-xs" style={{ color: previewPalette.muted }}>
                {getLangName(adminEditLang)} · Click any section below to edit it
              </span>
            </div>

            <StorefrontView
              config={localizedConfigForPreview}
              products={products}
              palette={previewPalette}
              language={adminEditLang}
              onSelectProduct={(p) => {
                setEditingProductId(p.id);
                setActiveTab('products');
              }}
              onQuickAdd={(p) => {
                setEditingProductId(p.id);
                setActiveTab('products');
              }}
              inspectorMode
              selectedSectionId={selectedSectionId}
              onInspectSection={handleInspectFromPreview}
            />
          </div>
        </section>
      </div>
    </div>
  );
};
