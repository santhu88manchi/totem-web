import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, TYPOGRAPHY, RADIUS, SPACING } from '../styles/theme';

/**
 * CyberButton - Neon-bordered button with press animations
 * @param {string} title - Button text
 * @param {function} onPress - Press handler
 * @param {string} variant - 'primary' | 'secondary' | 'ghost'
 * @param {string} color - Accent color override
 * @param {boolean} disabled - Disable state
 */
export default function CyberButton({
    title,
    onPress,
    variant = 'primary',
    color = COLORS.neonCyan,
    disabled = false,
    style,
}) {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    const handlePressIn = () => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 0.95,
                useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
                toValue: 1,
                duration: 150,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const handlePressOut = () => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 3,
                tension: 100,
                useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const getButtonStyle = () => {
        switch (variant) {
            case 'secondary':
                return {
                    backgroundColor: 'transparent',
                    borderColor: color,
                    borderWidth: 1,
                };
            case 'ghost':
                return {
                    backgroundColor: 'transparent',
                    borderColor: 'transparent',
                };
            default: // primary
                return {
                    backgroundColor: color,
                    borderColor: color,
                    borderWidth: 1,
                };
        }
    };

    const getTextColor = () => {
        if (variant === 'primary') return COLORS.cyberBlack;
        return color;
    };

    const glowColor = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['rgba(0,245,255,0)', `${color}66`],
    });

    return (
        <Animated.View
            style={[
                {
                    transform: [{ scale: scaleAnim }],
                },
                style,
            ]}
        >
            <Animated.View
                style={[
                    styles.glowLayer,
                    {
                        backgroundColor: glowColor,
                        shadowColor: color,
                        shadowOpacity: glowAnim,
                        shadowRadius: 20,
                    },
                ]}
            />
            <TouchableOpacity
                style={[styles.button, getButtonStyle(), disabled && styles.disabled]}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={0.8}
                disabled={disabled}
            >
                <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xl,
        borderRadius: RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 160,
    },
    text: {
        ...TYPOGRAPHY.label,
        fontSize: 14,
    },
    glowLayer: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: RADIUS.full,
    },
    disabled: {
        opacity: 0.5,
    },
});
