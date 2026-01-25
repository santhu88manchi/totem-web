import dgram from 'react-native-udp';

// Constants
const PORT = 4555; // Different port than Campus Grid
const BROADCAST_ADDR = '255.255.255.255';

export class MeshService {
    constructor() {
        this.socket = null;
        this.peers = {};
        this.messages = [];
        this.totem = null; // The active totem we are connected to/hosting

        this.myId = Math.random().toString(36).substr(2, 9);
        this.myName = 'User-' + this.myId.substr(0, 4);

        this.onPeersUpdate = null;
        this.onMessage = null;
        this.onTotemFound = null; // Callback when we discover a Totem beacon

        this.beaconInterval = null;
    }

    setIdentity(name) {
        this.myName = name;
    }

    setCallbacks(onPeers, onMsg, onTotem) {
        this.onPeersUpdate = onPeers;
        this.onMessage = onMsg;
        this.onTotemFound = onTotem;
    }

    // Host a Totem (Beacons will include Totem info)
    setHostingTotem(totem) {
        this.totem = totem;
    }

    async start() {
        if (this.socket) return;

        this.socket = dgram.createSocket('udp4');
        this.socket.bind(PORT, async (err) => {
            if (err) console.error('Binding Error:', err);
            this.socket.setBroadcast(true);
        });

        this.socket.on('message', (msg, rinfo) => {
            try {
                const data = JSON.parse(msg.toString());
                this.handlePacket(data, rinfo);
            } catch (e) { }
        });

        this.beaconInterval = setInterval(() => this.broadcastBeacon(), 2000);
    }

    stop() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
        if (this.beaconInterval) clearInterval(this.beaconInterval);
    }

    broadcastBeacon() {
        if (!this.socket) return;
        const packet = {
            type: 'BEACON',
            id: this.myId,
            name: this.myName,
            totem: this.totem, // Broadcast the Totem we are standing at (if any)
            ts: Date.now()
        };
        this.sendPacket(packet);
    }

    broadcastMessage(text) {
        const packet = {
            type: 'MSG',
            id: Math.random().toString(36),
            senderId: this.myId,
            senderName: this.myName,
            text: text,
            ts: Date.now()
        };
        this.messages.push(packet);
        if (this.onMessage) this.onMessage(this.messages);
        this.sendPacket(packet);
    }

    sendPacket(obj) {
        if (!this.socket) return;
        const str = JSON.stringify(obj);
        this.socket.send(str, 0, str.length, PORT, BROADCAST_ADDR, (err) => { });
    }

    handlePacket(data, rinfo) {
        if (data.id === this.myId) return;

        if (data.type === 'BEACON') {
            // If peer updates generic info
            this.peers[data.id] = { ...data, lastSeen: Date.now() };
            if (this.onPeersUpdate) this.onPeersUpdate(this.peers);

            // If peer is declaring a Totem, let the app know
            if (data.totem && this.onTotemFound) {
                this.onTotemFound(data.totem);
            }
        }
        else if (data.type === 'MSG') {
            this.messages.push(data);
            if (this.onMessage) this.onMessage(this.messages);
        }
    }
}
