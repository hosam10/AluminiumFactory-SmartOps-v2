/**
 * AlumFactory – תעודת זהות עיצובית
 * Design identity: תעשיית אלומיניום – מקצועי, נקי, מודרני (Industrial / Aluminum / Clean)
 */

import { I18nManager, Platform } from 'react-native';

// ─── Brand Colors ─────────────────────────────────────────────────────────
// Primary: Teal – מזכיר מתכת + טק, מקצועי וברור (Light: teal-600, Dark: teal-400)
const brandPrimaryLight = '#0D9488';
const brandPrimaryDark = '#2DD4BF';

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#475569',
    background: '#F8FAFC',
    backgroundElevated: '#FFFFFF',
    tint: brandPrimaryLight,
    icon: '#475569',
    tabIconDefault: '#64748B',
    tabIconSelected: brandPrimaryLight,
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    success: '#059669',
    warning: '#D97706',
    error: '#DC2626',
  },
  dark: {
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    background: '#0F172A',
    backgroundElevated: '#1E293B',
    tint: brandPrimaryDark,
    icon: '#94A3B8',
    tabIconDefault: '#64748B',
    tabIconSelected: brandPrimaryDark,
    border: '#334155',
    borderLight: '#1E293B',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
  },
};

// ─── Typography ───────────────────────────────────────────────────────────
// גופן Noto Sans נטען ב-`app/_layout.tsx` (NotoSans_400Regular, NotoSans_600SemiBold, NotoSans_700Bold)
// ב-RTL (עברית) נשתמש בסקייל מעט גדול יותר כי לפעמים הפונט נראה קטן יותר ביחס ללטינית.
const fontRegular = 'NotoSans_400Regular';
const fontSemiBold = 'NotoSans_600SemiBold';
const fontBold = 'NotoSans_700Bold';
const TYPOGRAPHY_SCALE = I18nManager.isRTL ? 1.12 : 1;
const s = (n: number) => Math.round(n * TYPOGRAPHY_SCALE);

// גופנים מוגדלים לכל הפרויקט (גדול וברור)
export const Typography = {
  fontFamily: fontRegular,
  fontSemiBold,
  fontBold,
  display: { fontSize: s(42), fontWeight: '700' as const, lineHeight: s(50), fontFamily: fontBold },
  title: { fontSize: s(34), fontWeight: '700' as const, lineHeight: s(42), fontFamily: fontBold },
  subtitle: { fontSize: s(26), fontWeight: '600' as const, lineHeight: s(34), fontFamily: fontSemiBold },
  body: { fontSize: s(22), fontWeight: '400' as const, lineHeight: s(34), fontFamily: fontRegular },
  bodyStrong: { fontSize: s(22), fontWeight: '600' as const, lineHeight: s(34), fontFamily: fontSemiBold },
  caption: { fontSize: s(20), fontWeight: '400' as const, lineHeight: s(28), fontFamily: fontRegular },
  captionStrong: { fontSize: s(20), fontWeight: '600' as const, lineHeight: s(28), fontFamily: fontSemiBold },
  overline: { fontSize: s(18), fontWeight: '600' as const, lineHeight: s(24), letterSpacing: 0.5, fontFamily: fontSemiBold },
};

// ─── Spacing & Radius (לשימוש עקבי) ───────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  full: 9999,
};

// ─── Legacy Fonts (compatibility) ───────────────────────────────────────────
export const Fonts = Platform.select({
  ios: { sans: fontRegular, serif: 'Georgia', rounded: fontRegular, mono: 'Menlo' },
  default: { sans: fontRegular, serif: 'serif', rounded: fontRegular, mono: 'monospace' },
  web: {
    sans: "'Noto Sans', system-ui, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'Noto Sans', system-ui, sans-serif",
    mono: "ui-monospace, monospace",
  },
});
