import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../styles/theme';

/**
 * MessageBubble - Styled chat message with cyberpunk aesthetics
 * @param {string} senderName - Name of the sender
 * @param {string} text - Message content
 * @param {string} timestamp - When the message was sent
 * @param {boolean} isOwn - If this message is from the current user
 */
export default function MessageBubble({ senderName, text, timestamp, isOwn = false }) {
    // Generate a consistent color based on sender name
    const getAvatarColor = (name) => {
        const colors = [COLORS.neonCyan, COLORS.neonMagenta, COLORS.neonGreen, COLORS.neonPink, COLORS.neonOrange];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    // Generate initials
    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const avatarColor = getAvatarColor(senderName);

    return (
        <View style={[styles.container, isOwn && styles.ownContainer]}>
            {/* Avatar */}
            <View style={[styles.avatar, { backgroundColor: avatarColor + '33', borderColor: avatarColor }]}>
                <Text style={[styles.avatarText, { color: avatarColor }]}>{getInitials(senderName)}</Text>
            </View>

            {/* Message Content */}
            <View style={[styles.bubble, isOwn && styles.ownBubble]}>
                <View style={styles.header}>
                    <Text style={[styles.sender, { color: avatarColor }]}>{senderName}</Text>
                    {timestamp && <Text style={styles.timestamp}>{timestamp}</Text>}
                </View>
                <Text style={styles.text}>{text}</Text>

                {/* Accent Line */}
                <View style={[styles.accentLine, { backgroundColor: avatarColor }]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginBottom: SPACING.md,
        paddingHorizontal: SPACING.sm,
    },
    ownContainer: {
        flexDirection: 'row-reverse',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.sm,
    },
    avatarText: {
        ...TYPOGRAPHY.label,
        fontSize: 12,
    },
    bubble: {
        flex: 1,
        backgroundColor: COLORS.cardBg,
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden',
    },
    ownBubble: {
        marginRight: SPACING.sm,
        marginLeft: 0,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    sender: {
        ...TYPOGRAPHY.label,
        fontSize: 11,
    },
    timestamp: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted,
    },
    text: {
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
    },
    accentLine: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 3,
        borderTopLeftRadius: RADIUS.lg,
        borderBottomLeftRadius: RADIUS.lg,
    },
});
