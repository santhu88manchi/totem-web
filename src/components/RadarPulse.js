import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';
import { COLORS } from '../styles/theme';

/**
 * RadarPulse - Animated concentric circles for scanning mode
 * Creates a cyberpunk radar effect with pulsing rings
 */
export default function RadarPulse({ size = 200, color = COLORS.neonCyan }) {
    const pulse1 = useRef(new Animated.Value(0)).current;
    const pulse2 = useRef(new Animated.Value(0)).current;
    const pulse3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const createPulse = (animatedValue, delay) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(animatedValue, {
                        toValue: 1,
                        duration: 2000,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(animatedValue, {
                        toValue: 0,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ])
            );
        };

        const animation = Animated.parallel([
            createPulse(pulse1, 0),
            createPulse(pulse2, 666),
            createPulse(pulse3, 1333),
        ]);

        animation.start();
        return () => animation.stop();
    }, []);

    const createRingStyle = (animatedValue) => ({
        transform: [
            {
                scale: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 1.2],
                }),
            },
        ],
        opacity: animatedValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.8, 0.4, 0],
        }),
    });

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            {/* Core Dot */}
            <View style={[styles.core, { backgroundColor: color }]} />

            {/* Pulse Rings */}
            <Animated.View
                style={[
                    styles.ring,
                    { borderColor: color, width: size, height: size },
                    createRingStyle(pulse1),
                ]}
            />
            <Animated.View
                style={[
                    styles.ring,
                    { borderColor: color, width: size, height: size },
                    createRingStyle(pulse2),
                ]}
            />
            <Animated.View
                style={[
                    styles.ring,
                    { borderColor: color, width: size, height: size },
                    createRingStyle(pulse3),
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    core: {
        width: 12,
        height: 12,
        borderRadius: 6,
        position: 'absolute',
        zIndex: 10,
    },
    ring: {
        position: 'absolute',
        borderWidth: 2,
        borderRadius: 9999,
    },
});
