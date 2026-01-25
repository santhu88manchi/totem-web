# Totem 📍👻

> **The Location-Locked Ghost Server**

**Totem** is a P2P social network anchored to physical reality.
Chat rooms and file drops only valid if you are physically standing at the specific GPS coordinates.

## 🧠 How it Works

1.  **Drop Anchor**: A user "Plants a Totem" at their current location (e.g., a park bench).
2.  **Geofencing**: The app checks if you are within 50m of any active Totem.
3.  **Mesh Activation**: If inside, you join the UDP mesh for that Totem.
4.  **Data Evaporation**: Messages are ephemeral. When the last person leaves the circle, the Totem's data vanishes.

## 🚀 Operations Manual

1.  **Walk**: Go to a location.
2.  **Scan**: The app scans for nearby Totems broadcast by other phones.
3.  **Connect**: If found, you enter the chat.
4.  **Plant**: Or, create your own Totem to start a room.

## 🛠 Prerequisites

**Requires Physical Device** (GPS + Wi-Fi).
**Requires multiple users** to form a persistent mesh.

```bash
# 1. Initialize
npm install

# 2. Deploy
npx expo run:android
# or
npx expo run:ios
```

## ⚠️ Concept Note
This enforces "Proof of Presence". You cannot remote into a Totem. You must be there.

---
*Digital artifacts in the physical world.*
