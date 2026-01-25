import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';
import { MeshService } from '../services/MeshService';
import { GeofenceService } from '../services/GeofenceService';

const mesh = new MeshService();

export default function TotemScreen() {
    useKeepAwake();

    const [mode, setMode] = useState('SCANNING'); // SCANNING, ACTIVE
    const [currentTotem, setCurrentTotem] = useState(null);
    const [distance, setDistance] = useState(null);
    const [handle, setHandle] = useState('Drifter');

    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');

    useEffect(() => {
        init();
        return () => mesh.stop();
    }, []);

    const init = async () => {
        const perm = await GeofenceService.requestPermissions();
        if (!perm) return Alert.alert('Permission', 'Location needed to find Totems.');

        mesh.setCallbacks(
            (peers) => { }, // We don't visualize peers in this UI, just chat
            (msgs) => setMessages([...msgs]),
            (foundTotem) => checkTotem(foundTotem)
        );
        mesh.start();

        // Loop to check distance
        setInterval(updateDistance, 3000);
    };

    const checkTotem = async (totem) => {
        // If we already have a totem, ignore (or maybe switch if closer?)
        // For MVP, just lock onto the first one found or hosted.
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
                    mesh.setHostingTotem(null); // Stop re-broadcasting if we left
                }
            }
        }
    };

    const createTotem = async () => {
        Alert.prompt('Anchor Totem', 'Name this location:', async (name) => {
            if (name) {
                const t = await GeofenceService.createTotem(name);
                if (t) {
                    setCurrentTotem(t);
                    setMode('ACTIVE');
                    mesh.setHostingTotem(t); // Broadcast this totem to others
                }
            }
        });
    };

    const sendMessage = () => {
        if (!inputText.trim()) return;
        mesh.broadcastMessage(inputText.trim());
        setInputText('');
    };

    const renderMessage = ({ item }) => (
        <View style={styles.msgRow}>
            <Text style={styles.msgSender}>{item.senderName}</Text>
            <Text style={styles.msgText}>{item.text}</Text>
        </View>
    );

    if (mode === 'SCANNING') {
        return (
            <View style={styles.container}>
                <LinearGradient colors={['#000000', '#1a1a1a']} style={styles.bg} />
                <View style={styles.center}>
                    <Text style={styles.radarIcon}>📡</Text>
                    <Text style={styles.status}>SCANNING GEOSPATIAL LAYER...</Text>
                    <Text style={styles.sub}>No active Totems found within 50m.</Text>

                    <TouchableOpacity style={styles.createBtn} onPress={createTotem}>
                        <Text style={styles.createBtnText}>DROP TOTEM</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#1a1a1a', '#2c3e50']} style={styles.bg} />

            <View style={styles.header}>
                <Text style={styles.totemName}>TOTEM: {currentTotem?.name}</Text>
                <Text style={styles.dist}>{distance}m away</Text>
                <Text style={styles.warn}>⚠ Data evaporates on exit</Text>
            </View>

            <FlatList
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                style={styles.list}
            />

            <View style={styles.inputBar}>
                <TextInput
                    style={styles.input}
                    placeholder="Whisper to the room..."
                    placeholderTextColor="#888"
                    value={inputText}
                    onChangeText={setInputText}
                />
                <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
                    <Text style={styles.sendBtnText}>➔</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    bg: { ...StyleSheet.absoluteFillObject },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
    radarIcon: { fontSize: 80, marginBottom: 20, opacity: 0.7 },
    status: { color: '#00ff9d', fontSize: 16, letterSpacing: 2, marginBottom: 10 },
    sub: { color: '#666', marginBottom: 40 },
    createBtn: { borderColor: '#00ff9d', borderWidth: 1, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 30 },
    createBtnText: { color: '#00ff9d', fontWeight: 'bold' },

    header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#333' },
    totemName: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    dist: { color: '#00ff9d', fontSize: 14, marginTop: 5 },
    warn: { color: '#e74c3c', fontSize: 12, marginTop: 5 },

    list: { flex: 1, padding: 20 },
    msgRow: { marginBottom: 15, borderLeftWidth: 2, borderLeftColor: '#444', paddingLeft: 10 },
    msgSender: { color: '#888', fontSize: 10, marginBottom: 2 },
    msgText: { color: '#fff', fontSize: 16 },

    inputBar: { flexDirection: 'row', padding: 20, borderTopWidth: 1, borderTopColor: '#333' },
    input: { flex: 1, backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10 },
    sendBtn: { marginLeft: 10, justifyContent: 'center', alignItems: 'center', padding: 15, backgroundColor: '#333', borderRadius: 10 },
    sendBtnText: { color: '#fff', fontWeight: 'bold' },
});
