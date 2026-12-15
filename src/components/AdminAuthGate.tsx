import React from 'react';
import { ArrowLeft, Lock, LogIn, LogOut } from 'lucide-react';
import { DEFAULT_LANGUAGE, getUiStrings } from '../i18n/translations';
import { AppLanguage, StoreConfig } from '../types/store';
import { getHeadingFontFamily, getRadiusValue, ThemePalette } from '../utils/themeTokens';

interface AdminAuthGateProps {
  config: StoreConfig;
  palette: ThemePalette;
  language?: AppLanguage;
  authReady: boolean;
  currentUser: { email: string | null; emailVerified: boolean } | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onBackToStore: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  config,
  palette,
  language = DEFAULT_LANGUAGE,
  authReady,
  currentUser,
  onSignInGoogle,
  onSignOut,
  onBackToStore,
}) => {
  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);
  const t = getUiStrings(language);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      <div
        className="w-full max-w-md border p-8 space-y-6 shadow-sm"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderRadius: radius,
        }}
      >
        <div className="space-y-2">
          <div
            className="w-10 h-10 flex items-center justify-center border"
            style={{
              backgroundColor: palette.subtleSurface,
              borderColor: palette.border,
              borderRadius: radius,
            }}
          >
            <Lock className="w-5 h-5" style={{ color: config.accentColor }} />
          </div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ fontFamily: headingFont }}
          >
            {t.adminAccessTitle}
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
            {!authReady
              ? t.checkingAdminSession
              : currentUser
                ? t.signedInNonAdmin(currentUser.email || '—')
                : t.signInAdminPrompt(config.brandName)}
          </p>
        </div>

        {authReady && (
          <div className="space-y-3">
            {!currentUser ? (
              <button
                type="button"
                onClick={() => void onSignInGoogle()}
                className="w-full py-3 px-4 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: config.accentColor,
                  borderRadius: radius,
                }}
              >
                <LogIn className="w-4 h-4" />
                <span>{t.signInWithGoogle}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="w-full py-3 px-4 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: config.accentColor,
                  borderRadius: radius,
                }}
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOutSwitch}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBackToStore}
              className="w-full py-2.5 px-4 text-sm font-medium border inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-80"
              style={{
                borderColor: palette.border,
                color: palette.text,
                borderRadius: radius,
              }}
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t.backToStorefront}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
