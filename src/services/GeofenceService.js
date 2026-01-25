import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOTEM_KEY = 'ACTIVE_TOTEM';
const RADIUS_METERS = 50;

/**
 * GeofenceService: Manages GPS anchoring.
 */
export const GeofenceService = {

    /**
     * Request permissions.
     */
    requestPermissions: async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        return status === 'granted';
    },

    /**
     * Get current location.
     */
    getLocation: async () => {
        try {
            const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
            return location.coords;
        } catch (e) {
            console.log('Location Error', e);
            return null;
        }
    },

    /**
     * Create (Anchor) a Totem at current location.
     */
    createTotem: async (name) => {
        const coords = await GeofenceService.getLocation();
        if (!coords) return null;

        const totem = {
            id: Date.now().toString(),
            name,
            latitude: coords.latitude,
            longitude: coords.longitude,
            created: Date.now()
        };

        // In a real P2P mesh, we'd broadcast this. 
        // For MVP, we "simulate" persistence by just saving it locally as the "Active" totem you are hosting.
        await AsyncStorage.setItem(TOTEM_KEY, JSON.stringify(totem));
        return totem;
    },

    /**
     * Check if we are inside the active Totem's range.
     * (Simulated: Checks against locally stored Totem, or one received via Mesh).
     */
    checkGeofence: async (targetTotem) => {
        if (!targetTotem) return false;
        const coords = await GeofenceService.getLocation();
        if (!coords) return false;

        const distance = GeofenceService.getDistance(
            coords.latitude, coords.longitude,
            targetTotem.latitude, targetTotem.longitude
        );

        return distance <= RADIUS_METERS;
    },

    /**
     * Haversine Formula for distance in meters.
     */
    getDistance: (lat1, lon1, lat2, lon2) => {
        const R = 6371e3; // metres
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }
};
