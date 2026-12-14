import { BorderRadius, CardAspect, HeadingFont, SurfaceMode } from '../types/store';

export interface ThemePalette {
  isDark: boolean;
  bg: string;
  surface: string;
  subtleSurface: string;
  text: string;
  muted: string;
  border: string;
}

export function getThemePalette(mode: SurfaceMode): ThemePalette {
  switch (mode) {
    case 'paper':
      return {
        isDark: false,
        bg: '#FAF8F4',
        surface: '#FFFFFF',
        subtleSurface: '#F1EDE4',
        text: '#191815',
        muted: '#5F5B53',
        border: 'rgba(25, 24, 21, 0.11)',
      };
    case 'slate':
      return {
        isDark: false,
        bg: '#F3F5F8',
        surface: '#FFFFFF',
        subtleSurface: '#E7EBF0',
        text: '#0F172A',
        muted: '#475569',
        border: 'rgba(15, 23, 42, 0.11)',
      };
    case 'charcoal':
      return {
        isDark: true,
        bg: '#0E0F11',
        surface: '#16181C',
        subtleSurface: '#1F2228',
        text: '#F5F5F4',
        muted: '#A1A1AA',
        border: 'rgba(255, 255, 255, 0.11)',
      };
    case 'chalk':
    default:
      return {
        isDark: false,
        bg: '#F7F7F5',
        surface: '#FFFFFF',
        subtleSurface: '#EFEFEA',
        text: '#141413',
        muted: '#575652',
        border: 'rgba(20, 20, 19, 0.10)',
      };
  }
}

export function getReadableAccent(accentHex: string, isDark: boolean): string {
  if (!isDark) return accentHex;
  const lower = accentHex.toLowerCase();
  if (lower === '#1d4ed8' || lower === '#2563eb') return '#60A5FA';
  if (lower === '#18181b') return '#E4E4E7';
  if (lower === '#b83b24') return '#F87171';
  if (lower === '#15803d') return '#4ADE80';
  if (lower === '#b45309') return '#FBBF24';
  return accentHex;
}

export function getHeadingFontFamily(font: HeadingFont): string {
  switch (font) {
    case 'Playfair Display':
      return '"Playfair Display", Georgia, serif';
    case 'Oswald':
      return '"Oswald", "Plus Jakarta Sans", sans-serif';
    case 'Bricolage Grotesque':
      return '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    case 'Plus Jakarta Sans':
    default:
      return '"Plus Jakarta Sans", system-ui, sans-serif';
  }
}

export function getRadiusValue(radius: BorderRadius): string {
  switch (radius) {
    case 'sharp':
      return '0px';
    case 'soft':
      return '12px';
    case 'subtle':
    default:
      return '6px';
  }
}

export function getAspectClass(aspect: CardAspect): string {
  switch (aspect) {
    case '3:4':
      return 'aspect-[3/4]';
    case '1:1':
      return 'aspect-square';
    case '4:3':
    default:
      return 'aspect-[4/3]';
  }
}

export function getGridColumnsClass(cols: 2 | 3 | 4): string {
  switch (cols) {
    case 2:
      return 'grid-cols-1 sm:grid-cols-2';
    case 4:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    case 3:
    default:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  }
}
