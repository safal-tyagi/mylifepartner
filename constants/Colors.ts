/**
 * Color palette for MyLifePartner.ai
 * Supports both light and dark themes with semantic color mapping
 */

export const Colors = {
  light: {
    // Brand Colors
    primary: '#8c3f41', // Primary brand color
    primaryLight: '#bc5558', // Lighter variant
    primaryDark: '#540f12', // Darker variant
    accent: '#fcddc5', // Accent/secondary color
    background: '#fffff0', // Main background

    // UI Colors
    surface: '#ffffff', // Cards, modals
    surfaceVariant: '#faf8f5', // Alternative surface
    overlay: 'rgba(84, 15, 18, 0.5)', // Modal overlays

    // Text Colors
    text: '#1a1a1a', // Primary text
    textSecondary: '#666666', // Secondary text
    textTertiary: '#999999', // Tertiary text
    textInverse: '#ffffff', // Text on dark backgrounds

    // Interactive Colors
    link: '#8c3f41', // Links
    linkPressed: '#540f12', // Pressed links

    // Status Colors
    success: '#4caf50', // Success states
    warning: '#ff9800', // Warning states
    error: '#f44336', // Error states
    info: '#2196f3', // Info states

    // Border & Divider Colors
    border: '#e0e0e0', // Default borders
    borderLight: '#f0f0f0', // Light borders
    divider: '#eeeeee', // Dividers

    // Input Colors
    inputBackground: '#ffffff',
    inputBorder: '#dddddd',
    inputBorderFocused: '#8c3f41',
    inputPlaceholder: '#999999',

    // Button Colors
    buttonPrimary: '#8c3f41',
    buttonPrimaryPressed: '#540f12',
    buttonSecondary: '#fcddc5',
    buttonSecondaryPressed: '#f4caa8',
    buttonDisabled: '#cccccc',

    // Tab Colors
    tabActive: '#8c3f41',
    tabInactive: '#666666',
    tabBackground: '#ffffff',

    // Navigation Colors
    headerBackground: '#fffff0',
    headerTitle: '#1a1a1a',
    headerTint: '#8c3f41',
  },

  dark: {
    // Brand Colors (adjusted for dark theme)
    primary: '#d4696c', // Lighter primary for dark mode
    primaryLight: '#e89fa2', // Even lighter variant
    primaryDark: '#9e4347', // Slightly lighter dark variant
    accent: '#3d2f28', // Darker accent for contrast
    background: '#0f0f0a', // Dark background (inverse of light)

    // UI Colors
    surface: '#1a1a1a', // Cards, modals
    surfaceVariant: '#2a2a2a', // Alternative surface
    overlay: 'rgba(212, 105, 108, 0.5)', // Modal overlays

    // Text Colors
    text: '#ffffff', // Primary text
    textSecondary: '#cccccc', // Secondary text
    textTertiary: '#999999', // Tertiary text
    textInverse: '#1a1a1a', // Text on light backgrounds

    // Interactive Colors
    link: '#d4696c', // Links
    linkPressed: '#e89fa2', // Pressed links

    // Status Colors
    success: '#66bb6a', // Success states
    warning: '#ffb74d', // Warning states
    error: '#ef5350', // Error states
    info: '#42a5f5', // Info states

    // Border & Divider Colors
    border: '#333333', // Default borders
    borderLight: '#2a2a2a', // Light borders
    divider: '#222222', // Dividers

    // Input Colors
    inputBackground: '#2a2a2a',
    inputBorder: '#444444',
    inputBorderFocused: '#d4696c',
    inputPlaceholder: '#888888',

    // Button Colors
    buttonPrimary: '#d4696c',
    buttonPrimaryPressed: '#e89fa2',
    buttonSecondary: '#3d2f28',
    buttonSecondaryPressed: '#2d1f18',
    buttonDisabled: '#444444',

    // Tab Colors
    tabActive: '#d4696c',
    tabInactive: '#cccccc',
    tabBackground: '#1a1a1a',

    // Navigation Colors
    headerBackground: '#0f0f0a',
    headerTitle: '#ffffff',
    headerTint: '#d4696c',
  },
} as const

export type ThemeColors = typeof Colors.light | typeof Colors.dark

// Helper function to get colors based on theme
export const getColors = (isDark: boolean) => {
  return isDark ? Colors.dark : Colors.light
}

// Semantic color mapping for better maintainability
export const semanticColors = {
  primary: 'primary',
  secondary: 'accent',
  success: 'success',
  warning: 'warning',
  error: 'error',
  info: 'info',
} as const

// Spacing constants
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
} as const

// Border radius constants
export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const

// Typography scale
export const Typography = {
  fontFamily: {
    light: 'Inter_300Light',
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semiBold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
    // Fallback to system fonts if Inter is not available
    system: {
      ios: 'System',
      android: 'Roboto',
      default: 'Inter_400Regular',
    },
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 28,
    xxxxl: 32,
  },
  fontWeight: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
} as const

// Shadow styles
export const Shadows = {
  light: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  dark: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
      elevation: 8,
    },
  },
} as const
