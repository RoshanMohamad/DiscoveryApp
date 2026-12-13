export type ColorPalette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textOnPrimary: string;
  primary: string;
  primaryMuted: string;
  /** Light sage for links on top of photos (the normal primary is too dark there). */
  linkOnImage: string;
  danger: string;
  success: string;
  favourite: string;
  overlay: string;
  /** Frosted-glass panel fill (translucent, so the gradient behind shows through). */
  glass: string;
  /** Thin light edge that makes a glass panel read as glass. */
  glassBorder: string;
  /** Near-opaque glass for bottom sheets and the tab bar. */
  sheet: string;
};

// Sage / forest-green palette with a warm parcel-tan accent (from the
// "A little closer" design reference). Flat colours only.
export const lightColors: ColorPalette = {
  background: '#F3F5EE',
  surface: '#FFFFFF',
  surfaceAlt: '#E6EDDD',
  border: '#D3DEC8',
  text: '#16382B',
  textMuted: '#5A6F5F',
  textOnPrimary: '#FFFFFF',
  primary: '#2F6B47',
  primaryMuted: '#DCE8D2',
  linkOnImage: '#CFE6C0',
  danger: '#C62828',
  success: '#2E7D32',
  favourite: '#E0464F',
  overlay: 'rgba(14, 32, 22, 0.45)',
  glass: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(47, 107, 71, 0.18)',
  sheet: 'rgba(255, 255, 255, 0.97)',
};

export const darkColors: ColorPalette = {
  background: '#0B1611',
  surface: '#15261D',
  surfaceAlt: '#1E3328',
  border: '#2E4A3B',
  text: '#EEF3E8',
  textMuted: '#A9BBA9',
  textOnPrimary: '#FFFFFF',
  primary: '#3F8A5A',
  primaryMuted: '#1F3D2C',
  linkOnImage: '#CFE6C0',
  danger: '#FF7A6B',
  success: '#6CCB86',
  favourite: '#FF5A64',
  overlay: 'rgba(4, 12, 8, 0.7)',
  glass: 'rgba(255, 255, 255, 0.07)',
  glassBorder: 'rgba(220, 240, 220, 0.16)',
  sheet: 'rgba(18, 36, 27, 0.97)',
};

/** "#RRGGBB" + alpha -> "rgba(r, g, b, a)". Used to fade images into the screen background. */
export const withAlpha = (hex: string, alpha: number): string => {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/** Brand gradient for primary buttons (two stops, left -> right). */
export const primaryGradient = {
  light: ['#3F8A5A', '#1E4A34'],
  dark: ['#3F8A5A', '#1E4A34'],
} as const;

/** Page background: a soft diagonal wash instead of one flat colour. */
export const screenGradient = {
  light: ['#F6F7F1', '#EDF2E6', '#F3F5EE'],
  dark: ['#0B1611', '#16301F', '#0D1A13'],
} as const;
