/**
 * CONSUMER PREMIUM DESIGN SYSTEM
 * Vibrant, modern, friendly.
 */

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// ────────────────────────────────────────────────────────
// PALETTE
// ────────────────────────────────────────────────────────

export const Colors = {
    primary: '#000000',
    background: '#000000',
    surface: '#1A1A1A',

    // Brand Colors
    brand: {
        primary: '#4A90E2', // Bright Blue
        secondary: '#D4AF37', // Gold (for premium accents)
        tertiary: '#FF5E57', // Accent Red
    },

    // Text
    text: {
        primary: '#FFFFFF',
        secondary: '#E0E0E0',
        tertiary: '#A0A0A0',
        muted: '#666666',
        inverse: '#000000',
    },

    // UI
    border: '#333333',
    overlay: 'rgba(0,0,0,0.6)',
    success: '#2ECC71',
    error: '#FF3B30',
};

// ────────────────────────────────────────────────────────
// TYPOGRAPHY
// ────────────────────────────────────────────────────────

export const Type = {
    // Sizes
    sizes: {
        xxxl: 40,
        xxl: 32,
        xl: 24,
        lg: 20,
        md: 16,
        sm: 14,
        xs: 12,
    },

    // Weights
    weights: {
        regular: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
        heavy: '800' as const,
    },

    // Presets
    hero: {
        fontSize: 40,
        fontWeight: '800' as const,
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },
    title: {
        fontSize: 28,
        fontWeight: '700' as const,
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: '400' as const,
        color: '#E0E0E0',
        lineHeight: 24,
    },
    body: {
        fontSize: 16,
        fontWeight: '400' as const,
        color: '#E0E0E0',
        lineHeight: 22,
    },
    label: {
        fontSize: 14,
        fontWeight: '600' as const,
        color: '#A0A0A0',
        letterSpacing: 1,
        textTransform: 'uppercase' as const,
    },
};

// ────────────────────────────────────────────────────────
// LAYOUT & SPACING
// ────────────────────────────────────────────────────────

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const Layout = {
    window: { width, height },
    // Web Container
    webMaxWidth: 480,
    webMaxHeight: 920,
    borderRadius: {
        sm: 8,
        md: 12,
        lg: 20,
        xl: 32,
    },
};
