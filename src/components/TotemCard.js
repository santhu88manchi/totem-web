import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../styles/theme';

/**
 * TotemCard - Glassmorphic card displaying totem information
 * @param {string} name - Totem name
 * @param {number} distance - Distance in meters
 * @param {number} maxDistance - Max range (for percentage calculation)
 * @param {number} peerCount - Number of connected peers
 */
export default function TotemCard({ name, distance = 0, maxDistance = 50, peerCount = 0 }) {
    // Calculate percentage of range used (for visual indicator)
    const rangePercent = Math.min(100, (distance / maxDistance) * 100);
    const isNearEdge = rangePercent > 70;

    return (
        <View style={styles.cardWrapper}>
            {/* Glow Effect */}
            <View style={[styles.glow, { shadowColor: isNearEdge ? COLORS.danger : COLORS.neonCyan }]} />

            {/* Card Content */}
            <LinearGradient
                colors={[COLORS.cyberDark, COLORS.cyberMid]}
                style={styles.card}
            >
                {/* Animated Border */}
                <View style={[styles.borderAccent, { backgroundColor: isNearEdge ? COLORS.danger : COLORS.neonCyan }]} />

                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>📡</Text>
                    </View>
                    <View style={styles.headerText}>
                        <Text style={styles.label}>CONNECTED TO</Text>
                        <Text style={styles.name} numberOfLines={1}>{name}</Text>
                    </View>
                </View>

                {/* Distance Indicator */}
                <View style={styles.distanceContainer}>
                    <View style={styles.distanceRow}>
                        <Text style={styles.distanceLabel}>RANGE</Text>
                        <Text style={[styles.distanceValue, isNearEdge && { color: COLORS.danger }]}>
                            {distance}m / {maxDistance}m
                        </Text>
                    </View>
                    <View style={styles.rangeBar}>
                        <View
                            style={[
                                styles.rangeFill,
                                {
                                    width: `${rangePercent}%`,
                                    backgroundColor: isNearEdge ? COLORS.danger : COLORS.neonCyan,
                                }
                            ]}
                        />
                    </View>
                </View>

                {/* Footer Stats */}
                <View style={styles.footer}>
                    <View style={styles.stat}>
                        <Text style={styles.statIcon}>👥</Text>
                        <Text style={styles.statValue}>{peerCount}</Text>
                        <Text style={styles.statLabel}>PEERS</Text>
                    </View>
                    <View style={styles.warning}>
                        <Text style={styles.warningIcon}>⚠</Text>
                        <Text style={styles.warningText}>DATA EVAPORATES ON EXIT</Text>
                    </View>
                </View>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    cardWrapper: {
        marginHorizontal: SPACING.md,
        marginTop: SPACING.xxl,
        marginBottom: SPACING.md,
    },
    glow: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: RADIUS.xl,
        ...SHADOWS.neonCyan,
        opacity: 0.5,
    },
    card: {
        borderRadius: RADIUS.xl,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden',
    },
    borderAccent: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: RADIUS.lg,
        backgroundColor: COLORS.cyberBlack,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    icon: {
        fontSize: 24,
    },
    headerText: {
        flex: 1,
    },
    label: {
        ...TYPOGRAPHY.label,
        color: COLORS.textMuted,
        marginBottom: 2,
    },
    name: {
        ...TYPOGRAPHY.title,
        fontSize: 20,
        color: COLORS.textPrimary,
    },
    distanceContainer: {
        marginBottom: SPACING.lg,
    },
    distanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    distanceLabel: {
        ...TYPOGRAPHY.label,
        color: COLORS.textSecondary,
    },
    distanceValue: {
        ...TYPOGRAPHY.mono,
        color: COLORS.neonCyan,
    },
    rangeBar: {
        height: 4,
        backgroundColor: COLORS.cyberBlack,
        borderRadius: RADIUS.full,
        overflow: 'hidden',
    },
    rangeFill: {
        height: '100%',
        borderRadius: RADIUS.full,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statIcon: {
        fontSize: 16,
        marginRight: SPACING.xs,
    },
    statValue: {
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
        fontWeight: 'bold',
        marginRight: SPACING.xs,
    },
    statLabel: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted,
    },
    warning: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    warningIcon: {
        fontSize: 12,
        marginRight: SPACING.xs,
    },
    warningText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.danger,
        letterSpacing: 1,
    },
});
