// Totem - Cyberpunk Design System
// Neo-Tokyo meets Ghost in the Shell

export const COLORS = {
    // Base
    cyberBlack: '#0a0a0f',
    cyberDark: '#141420',
    cyberMid: '#1e1e2e',

    // Neon Accents
    neonCyan: '#00f5ff',
    neonMagenta: '#ff00ff',
    neonGreen: '#00ff9d',
    neonPink: '#ff2d95',
    neonOrange: '#ff6b35',

    // Text
    textPrimary: '#ffffff',
    textSecondary: '#6b7280',
    textMuted: '#4b5563',

    // Glows
    glowCyan: 'rgba(0, 245, 255, 0.3)',
    glowMagenta: 'rgba(255, 0, 255, 0.3)',
    glowGreen: 'rgba(0, 255, 157, 0.3)',

    // Gradients (start, end)
    gradientDark: ['#0a0a0f', '#141420'],
    gradientActive: ['#141420', '#1a1a2e'],
    gradientNeon: ['#00f5ff', '#ff00ff'],

    // UI
    border: '#2a2a3a',
    cardBg: 'rgba(20, 20, 32, 0.8)',
    inputBg: 'rgba(10, 10, 15, 0.9)',

    // Status
    danger: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
};

export const SHADOWS = {
    neonCyan: {
        shadowColor: '#00f5ff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 10,
    },
    neonMagenta: {
        shadowColor: '#ff00ff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 8,
    },
    subtle: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
};

export const TYPOGRAPHY = {
    // Titles
    title: {
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    subtitle: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 4,
        textTransform: 'uppercase',
    },

    // Body
    body: {
        fontSize: 16,
        fontWeight: '400',
        lineHeight: 24,
    },
    bodySmall: {
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 20,
    },

    // Labels
    label: {
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    caption: {
        fontSize: 10,
        fontWeight: '500',
        letterSpacing: 0.5,
    },

    // Mono (for code/data)
    mono: {
        fontSize: 14,
        fontFamily: 'monospace',
        letterSpacing: 1,
    },
};

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const RADIUS = {
    sm: 4,
    md: 8,
    lg: 16,
    xl: 24,
    full: 9999,
};
