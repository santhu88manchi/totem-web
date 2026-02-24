import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    FlatList,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Animated,
    Easing,
    Modal,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';

// Services
import { MeshService } from '../services/MeshService';
import { GeofenceService } from '../services/GeofenceService';

// Components
import RadarPulse from '../components/RadarPulse';
import CyberButton from '../components/CyberButton';
import MessageBubble from '../components/MessageBubble';
import TotemCard from '../components/TotemCard';

// Theme
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../styles/theme';

const mesh = new MeshService();
const APP_VERSION = 'v2.0.0';
const BUILD_DATE = '2026-01-31';

export default function TotemScreen() {
    useKeepAwake();

    const [mode, setMode] = useState('SCANNING'); // SCANNING, ACTIVE
    const [currentTotem, setCurrentTotem] = useState(null);
    const [distance, setDistance] = useState(null);
    const [handle, setHandle] = useState('');
    const [handleSet, setHandleSet] = useState(false);
    const [peerCount, setPeerCount] = useState(0);
    const [showSettings, setShowSettings] = useState(false);

    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');

    // Animations
    const glitchAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        init();
        startGlitchAnimation();

        // Fade in
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
        }).start();

        return () => mesh.stop();
    }, []);

    const startGlitchAnimation = () => {
        const glitch = () => {
            Animated.sequence([
                Animated.timing(glitchAnim, {
                    toValue: 1,
                    duration: 50,
                    useNativeDriver: true,
                }),
                Animated.timing(glitchAnim, {
                    toValue: 0,
                    duration: 50,
                    useNativeDriver: true,
                }),
            ]).start(() => {
                setTimeout(glitch, Math.random() * 5000 + 2000); // Random interval
            });
        };
        setTimeout(glitch, 2000);
    };

    const init = async () => {
        const perm = await GeofenceService.requestPermissions();
        if (!perm) return Alert.alert('⚠ PERMISSION REQUIRED', 'Location access needed to detect Totems in your vicinity.');

        mesh.setCallbacks(
            (peers) => setPeerCount(peers.length),
            (msgs) => setMessages([...msgs]),
            (foundTotem) => checkTotem(foundTotem)
        );
        mesh.start();

        // Loop to check distance
        setInterval(updateDistance, 3000);
    };

    const checkTotem = async (totem) => {
        if (!currentTotem) {
            const inside = await GeofenceService.checkGeofence(totem);
            if (inside) {
                setCurrentTotem(totem);
                setMode('ACTIVE');
            }
        }
    };

    const updateDistance = async () => {
        if (currentTotem) {
            const loc = await GeofenceService.getLocation();
            if (loc) {
                const d = GeofenceService.getDistance(loc.latitude, loc.longitude, currentTotem.latitude, currentTotem.longitude);
                setDistance(Math.round(d));
                if (d > 60) { // Exit buffer
                    setMode('SCANNING');
                    setCurrentTotem(null);
                    setMessages([]); // Data Evaporation
                    mesh.setHostingTotem(null);
                }
            }
        }
    };

    const createTotem = async () => {
        if (!handle.trim()) {
            return Alert.alert('⚠ IDENTITY REQUIRED', 'Enter your handle before dropping a Totem.');
        }

        Alert.prompt('🔮 ANCHOR TOTEM', 'Name this location:', async (name) => {
            if (name) {
                const t = await GeofenceService.createTotem(name);
                if (t) {
                    setCurrentTotem(t);
                    setMode('ACTIVE');
                    setHandleSet(true);
                    mesh.setHostingTotem(t);
                }
            }
        });
    };

    const sendMessage = () => {
        if (!inputText.trim()) return;
        mesh.broadcastMessage(inputText.trim(), handle || 'Anonymous');
        setInputText('');
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const now = Date.now();
        const diff = Math.floor((now - timestamp) / 1000);
        if (diff < 60) return 'now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        return `${Math.floor(diff / 3600)}h ago`;
    };

    // =============== SCANNING MODE ===============
    if (mode === 'SCANNING') {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor={COLORS.cyberBlack} />
                <LinearGradient colors={COLORS.gradientDark} style={styles.bg} />

                {/* Settings Button */}
                <TouchableOpacity
                    style={styles.settingsBtn}
                    onPress={() => setShowSettings(true)}
                >
                    <Text style={styles.settingsBtnText}>⚙</Text>
                </TouchableOpacity>

                <Animated.View style={[styles.scanningContent, { opacity: fadeAnim }]}>
                    {/* Title with Glitch Effect */}
                    <Animated.Text
                        style={[
                            styles.glitchTitle,
                            {
                                transform: [{
                                    translateX: glitchAnim.interpolate({
                                        inputRange: [0, 0.5, 1],
                                        outputRange: [0, -3, 0],
                                    }),
                                }],
                            },
                        ]}
                    >
                        TOTEM
                    </Animated.Text>
                    <Text style={styles.tagline}>LOCATION-LOCKED GHOST NETWORK</Text>

                    {/* Radar */}
                    <View style={styles.radarContainer}>
                        <RadarPulse size={200} color={COLORS.neonCyan} />
                    </View>

                    {/* Status */}
                    <Text style={styles.scanStatus}>SCANNING GEOSPATIAL LAYER...</Text>
                    <Text style={styles.scanSub}>No active Totems detected within 50m radius</Text>

                    {/* Handle Input */}
                    <View style={styles.handleContainer}>
                        <Text style={styles.handleLabel}>YOUR HANDLE</Text>
                        <TextInput
                            style={styles.handleInput}
                            placeholder="Enter your alias..."
                            placeholderTextColor={COLORS.textMuted}
                            value={handle}
                            onChangeText={setHandle}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    {/* Drop Totem Button */}
                    <CyberButton
                        title="DROP TOTEM"
                        onPress={createTotem}
                        variant="secondary"
                        color={COLORS.neonCyan}
                        disabled={!handle.trim()}
                    />

                    <Text style={styles.hint}>
                        Drop a Totem to anchor a chat room to this location
                    </Text>

                    {/* Version Badge */}
                    <Text style={styles.versionBadge}>{APP_VERSION}</Text>
                </Animated.View>

                {/* Settings Modal */}
                <Modal
                    visible={showSettings}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setShowSettings(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <LinearGradient
                                colors={[COLORS.cyberDark, COLORS.cyberMid]}
                                style={styles.modalGradient}
                            >
                                {/* Modal Header */}
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>SETTINGS</Text>
                                    <TouchableOpacity onPress={() => setShowSettings(false)}>
                                        <Text style={styles.closeBtn}>✕</Text>
                                    </TouchableOpacity>
                                </View>

                                <ScrollView style={styles.modalBody}>
                                    {/* App Info */}
                                    <View style={styles.settingsSection}>
                                        <Text style={styles.sectionTitle}>SYSTEM INFO</Text>
                                        <View style={styles.settingsRow}>
                                            <Text style={styles.settingsLabel}>Version</Text>
                                            <Text style={styles.settingsValue}>{APP_VERSION}</Text>
                                        </View>
                                        <View style={styles.settingsRow}>
                                            <Text style={styles.settingsLabel}>Build Date</Text>
                                            <Text style={styles.settingsValue}>{BUILD_DATE}</Text>
                                        </View>
                                        <View style={styles.settingsRow}>
                                            <Text style={styles.settingsLabel}>UI Theme</Text>
                                            <Text style={styles.settingsValue}>Cyberpunk v2</Text>
                                        </View>
                                    </View>

                                    {/* About */}
                                    <View style={styles.settingsSection}>
                                        <Text style={styles.sectionTitle}>ABOUT</Text>
                                        <Text style={styles.aboutText}>
                                            Totem is a P2P social network anchored to physical reality.
                                            Chat rooms only exist if you are physically present at the location.
                                        </Text>
                                        <Text style={styles.aboutText}>
                                            ⚠ Data evaporates when the last person leaves the circle.
                                        </Text>
                                    </View>

                                    {/* Handle */}
                                    <View style={styles.settingsSection}>
                                        <Text style={styles.sectionTitle}>IDENTITY</Text>
                                        <View style={styles.settingsRow}>
                                            <Text style={styles.settingsLabel}>Current Handle</Text>
                                            <Text style={styles.settingsValue}>{handle || 'Not Set'}</Text>
                                        </View>
                                    </View>
                                </ScrollView>
                            </LinearGradient>
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }

    // =============== ACTIVE MODE ===============
    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar barStyle="light-content" backgroundColor={COLORS.cyberBlack} />
            <LinearGradient colors={COLORS.gradientActive} style={styles.bg} />

            {/* Totem Card */}
            <TotemCard
                name={currentTotem?.name}
                distance={distance || 0}
                maxDistance={50}
                peerCount={peerCount}
            />

            {/* Chat Messages */}
            <FlatList
                data={messages}
                renderItem={({ item }) => (
                    <MessageBubble
                        senderName={item.senderName}
                        text={item.text}
                        timestamp={formatTime(item.timestamp)}
                        isOwn={item.senderName === handle}
                    />
                )}
                keyExtractor={item => item.id}
                style={styles.messageList}
                contentContainerStyle={styles.messageListContent}
                inverted={false}
            />

            {/* Input Bar */}
            <View style={styles.inputBar}>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.input}
                        placeholder="Whisper to the room..."
                        placeholderTextColor={COLORS.textMuted}
                        value={inputText}
                        onChangeText={setInputText}
                        onSubmitEditing={sendMessage}
                        returnKeyType="send"
                    />
                </View>
                <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} activeOpacity={0.7}>
                    <Text style={styles.sendBtnIcon}>➔</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.cyberBlack,
    },
    bg: {
        ...StyleSheet.absoluteFillObject,
    },

    // ===== SCANNING MODE =====
    scanningContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.xl,
    },
    glitchTitle: {
        ...TYPOGRAPHY.title,
        fontSize: 48,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    tagline: {
        ...TYPOGRAPHY.label,
        color: COLORS.textMuted,
        marginBottom: SPACING.xxl,
    },
    radarContainer: {
        marginBottom: SPACING.xl,
    },
    scanStatus: {
        ...TYPOGRAPHY.label,
        color: COLORS.neonCyan,
        marginBottom: SPACING.xs,
    },
    scanSub: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted,
        marginBottom: SPACING.xl,
        textAlign: 'center',
    },
    handleContainer: {
        width: '100%',
        marginBottom: SPACING.lg,
    },
    handleLabel: {
        ...TYPOGRAPHY.label,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xs,
        marginLeft: SPACING.sm,
    },
    handleInput: {
        backgroundColor: COLORS.inputBg,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.body,
    },
    hint: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted,
        marginTop: SPACING.lg,
        textAlign: 'center',
    },

    // ===== ACTIVE MODE =====
    messageList: {
        flex: 1,
    },
    messageListContent: {
        padding: SPACING.md,
        paddingBottom: SPACING.xl,
    },
    inputBar: {
        flexDirection: 'row',
        padding: SPACING.md,
        paddingBottom: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.cyberDark,
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: COLORS.inputBg,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        overflow: 'hidden',
    },
    input: {
        padding: SPACING.md,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.body,
    },
    sendBtn: {
        width: 48,
        height: 48,
        marginLeft: SPACING.sm,
        backgroundColor: COLORS.neonCyan,
        borderRadius: RADIUS.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendBtnIcon: {
        fontSize: 20,
        color: COLORS.cyberBlack,
        fontWeight: 'bold',
    },

    // ===== SETTINGS BUTTON =====
    settingsBtn: {
        position: 'absolute',
        top: SPACING.xxl,
        right: SPACING.lg,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.cyberDark,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
    },
    settingsBtnText: {
        fontSize: 22,
        color: COLORS.textSecondary,
    },

    // ===== VERSION BADGE =====
    versionBadge: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted,
        marginTop: SPACING.xl,
        padding: SPACING.sm,
        paddingHorizontal: SPACING.md,
        backgroundColor: COLORS.cyberDark,
        borderRadius: RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    // ===== SETTINGS MODAL =====
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        maxHeight: '80%',
        borderTopLeftRadius: RADIUS.xl,
        borderTopRightRadius: RADIUS.xl,
        overflow: 'hidden',
    },
    modalGradient: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxl,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
        paddingBottom: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    modalTitle: {
        ...TYPOGRAPHY.title,
        fontSize: 20,
        color: COLORS.textPrimary,
    },
    closeBtn: {
        fontSize: 24,
        color: COLORS.textSecondary,
    },
    modalBody: {
        maxHeight: 400,
    },
    settingsSection: {
        marginBottom: SPACING.lg,
    },
    sectionTitle: {
        ...TYPOGRAPHY.label,
        color: COLORS.neonCyan,
        marginBottom: SPACING.md,
    },
    settingsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    settingsLabel: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.textSecondary,
    },
    settingsValue: {
        ...TYPOGRAPHY.mono,
        color: COLORS.textPrimary,
    },
    aboutText: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.textMuted,
        lineHeight: 20,
        marginBottom: SPACING.sm,
    },
});
