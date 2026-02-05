/**
 * PREMIUM DESIGN SYSTEM
 * Best-in-class social news app design foundation
 * Supports Light & Dark modes with consistent premium feel
 */

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// ────────────────────────────────────────────────────────
// THEME COLORS
// ────────────────────────────────────────────────────────

export const DarkTheme = {
    // Base
    // Base
    background: '#000000',
    surface: '#1C1C1E',
    surfaceElevated: '#2C2C2E',

    // Brand
    brand: {
        primary: '#FACC15',      // Premium Gold (matches Search)
        secondary: '#2563EB',    // Blue secondary
        tertiary: '#EF4444',     // Red accent
    },

    // Text
    text: {
        primary: '#FFFFFF',
        secondary: '#A1A1AA',    // Zinc 400
        tertiary: '#71717A',     // Zinc 500
        muted: '#52525B',        // Zinc 600
        inverse: '#000000',
    },

    // UI Elements
    border: '#27272A',           // Zinc 800
    borderLight: '#3F3F46',
    overlay: 'rgba(0, 0, 0, 0.8)',

    // Semantic
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
};

export const LightTheme = {
    // Base
    background: '#FFFFFF',
    surface: '#F8F9FA',
    surfaceElevated: '#FFFFFF',

    // Brand (same as dark for consistency)
    brand: {
        primary: '#FACC15',
        secondary: '#2563EB',
        tertiary: '#EF4444',
    },

    // Text
    text: {
        primary: '#0A0A0A',
        secondary: '#404040',
        tertiary: '#737373',
        muted: '#A3A3A3',
        inverse: '#FFFFFF',
    },

    // UI Elements
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    overlay: 'rgba(0, 0, 0, 0.5)',

    // Semantic
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
};

// Default to dark theme (will be replaced with theme context)
export const Colors = DarkTheme;

// ────────────────────────────────────────────────────────
// ENHANCED TYPOGRAPHY
// ────────────────────────────────────────────────────────

import { Platform } from 'react-native';

export const Typography = {
    // Font Sizes
    sizes: {
        display: 48,    // Hero headlines
        xxxl: 40,       // Large titles
        xxl: 32,        // Section titles
        xl: 24,         // Card titles
        lg: 20,         // Subtitles
        md: 16,         // Body text
        sm: 14,         // Small body
        xs: 12,         // Captions
        xxs: 10,        // Labels
    },

    // Font Weights
    weights: {
        light: '300' as const,
        regular: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
        extrabold: '800' as const,
        black: '900' as const,
    },

    // Line Heights (relative to font size)
    lineHeights: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },

    // Letter Spacing
    letterSpacing: {
        tighter: -0.8,
        tight: -0.4,
        normal: 0,
        wide: 0.4,
        wider: 0.8,
        widest: 1.2,
    },

    // Preset Styles
    presets: {
        display: {
            fontSize: 48,
            fontWeight: '700' as const, // Bold for Playfair
            lineHeight: 56,
            letterSpacing: -0.8,
            fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
        },
        h1: {
            fontSize: 32,
            fontWeight: '700' as const,
            lineHeight: 40,
            letterSpacing: -0.4,
            fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
        },
        h2: {
            fontSize: 24,
            fontWeight: '700' as const,
            lineHeight: 32,
            letterSpacing: 0,
            fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
        },
        h3: {
            fontSize: 20,
            fontWeight: '700' as const,
            lineHeight: 28,
            letterSpacing: 0,
            fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
        },
        body: {
            fontSize: 16,
            fontWeight: '400' as const,
            lineHeight: 24,
            letterSpacing: 0,
            // Keep System font for readability, matching Search page logic
            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
        },
        bodyLarge: {
            fontSize: 18,
            fontWeight: '400' as const,
            lineHeight: 28,
            letterSpacing: 0,
            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
        },
        bodySmall: {
            fontSize: 14,
            fontWeight: '400' as const,
            lineHeight: 21,
            letterSpacing: 0,
            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
        },
        caption: {
            fontSize: 12,
            fontWeight: '500' as const,
            lineHeight: 16,
            letterSpacing: 0.4,
            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
        },
        label: {
            fontSize: 12,
            fontWeight: '700' as const,
            lineHeight: 16,
            letterSpacing: 1.2,
            textTransform: 'uppercase' as const,
            fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
        },
    },
};

// Backward compatibility
export const Type = {
    ...Typography.presets,
    sizes: Typography.sizes,
    weights: Typography.weights,
    // Legacy presets
    hero: Typography.presets.display,
    title: Typography.presets.h1,
    subtitle: Typography.presets.h3,
    label: Typography.presets.label,
};

// ────────────────────────────────────────────────────────
// REFINED SPACING SYSTEM
// ────────────────────────────────────────────────────────

export const Spacing = {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    xxxl: 40,
    xxxxl: 48,
    xxxxxl: 64,
};

// ────────────────────────────────────────────────────────
// LAYOUT & DIMENSIONS
// ────────────────────────────────────────────────────────

export const Layout = {
    window: { width, height },

    // Web Container
    webMaxWidth: 480,
    webMaxHeight: 920,

    // Border Radius
    radius: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
        xxl: 24,
        full: 9999,
    },

    // Shadows
    shadows: {
        sm: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
        },
        md: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        lg: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 5,
        },
        xl: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.2,
            shadowRadius: 16,
            elevation: 8,
        },
    },
};

// ────────────────────────────────────────────────────────
// ANIMATION TIMINGS
// ────────────────────────────────────────────────────────

export const Animation = {
    // Durations (ms)
    duration: {
        instant: 100,
        fast: 200,
        normal: 300,
        slow: 500,
        slower: 700,
    },

    // Easing
    easing: {
        easeIn: 'ease-in',
        easeOut: 'ease-out',
        easeInOut: 'ease-in-out',
        spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },

    // Spring configs (for react-native-reanimated)
    spring: {
        gentle: { damping: 20, stiffness: 90 },
        default: { damping: 15, stiffness: 150 },
        bouncy: { damping: 10, stiffness: 100 },
        snappy: { damping: 18, stiffness: 250 },
    },
};

// ────────────────────────────────────────────────────────
// EXPORTS
// ────────────────────────────────────────────────────────

export default {
    Colors,
    DarkTheme,
    LightTheme,
    Typography,
    Type,
    Spacing,
    Layout,
    Animation,
};
