// Custom color utility to replace react-native-paper theme colors
// This avoids the persistent errors with react-native-paper's theming system

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  error: string;
  surfaceVariant: string;
  onPrimary: string;
  onSecondary: string;
  onBackground: string;
  onError: string;
  // Additional colors used in the app
  success: string;
  warning: string;
  info: string;
}

// Light theme colors
export const lightColors: ColorPalette = {
  primary: '#8b5cf6',
  secondary: '#6366f1',
  background: '#f8fafc',
  surface: '#FFFFFF',
  onSurface: '#0F172A',
  onSurfaceVariant: '#475569',
  outline: '#E2E8F0',
  error: '#ef4444',
  surfaceVariant: '#FFFFFF',
  onPrimary: '#FFFFFF',
  onSecondary: '#FFFFFF',
  onBackground: '#0F172A',
  onError: '#FFFFFF',
  success: '#10b981',
  warning: '#f59e0b',
  info: '#3b82f6',
};

// Dark theme colors
export const darkColors: ColorPalette = {
  primary: '#a855f7',
  secondary: '#818cf8',
  background: '#0f172a',
  surface: '#1e293b',
  onSurface: '#f8fafc', // Brighter text for better contrast
  onSurfaceVariant: '#cbd5e1', // Brighter secondary text
  outline: '#475569',
  error: '#fca5a5', // Softer red for dark mode
  surfaceVariant: '#334155',
  onPrimary: '#FFFFFF',
  onSecondary: '#FFFFFF',
  onBackground: '#f8fafc', // Brighter text on dark background
  onError: '#FFFFFF',
  success: '#6ee7b7', // Softer green for dark mode
  warning: '#fde68a', // Softer yellow for dark mode
  info: '#93c5fd', // Softer blue for dark mode
};

// Default to light theme
export const colors = lightColors;

// Function to get colors based on theme mode
export const getColors = (isDark: boolean = false): ColorPalette => {
  return isDark ? darkColors : lightColors;
};

// Export default colors
export default colors;
