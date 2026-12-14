import React from 'react';
import { ArrowLeft, Lock, LogIn, LogOut } from 'lucide-react';
import { StoreConfig } from '../types/store';
import { getHeadingFontFamily, getRadiusValue, ThemePalette } from '../utils/themeTokens';

interface AdminAuthGateProps {
  config: StoreConfig;
  palette: ThemePalette;
  authReady: boolean;
  currentUser: { email: string | null; emailVerified: boolean } | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onBackToStore: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  config,
  palette,
  authReady,
  currentUser,
  onSignInGoogle,
  onSignOut,
  onBackToStore,
}) => {
  const radius = getRadiusValue(config.borderRadius);
  const headingFont = getHeadingFontFamily(config.headingFont);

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
            Admin Studio Access
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
            {!authReady
              ? 'Checking administrator session...'
              : currentUser
                ? `Signed in as ${currentUser.email || 'unknown account'}. Only the store administrator account can access the storefront editor and order manager.`
                : `Sign in with your administrator Google account to edit ${config.brandName} images, page structure, products, and orders.`}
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
                <span>Sign in with Google</span>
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
                <span>Sign out and switch account</span>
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
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Storefront</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
