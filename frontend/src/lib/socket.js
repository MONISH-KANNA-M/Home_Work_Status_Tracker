import { io } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

class SocketManager {
  constructor() {
    this.socket = null;
  }

  connect(userData) {
    if (!this.socket) {
      this.socket = io(SOCKET_URL);
      
      this.socket.on('connect', () => {
        console.log('🔌 Connected to server');
        this.socket.emit('joinRoom', userData);
      });

      this.socket.on('disconnect', () => {
        console.log('🔌 Disconnected from server');
      });
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket() {
    return this.socket;
  }
}

const socketManager = new SocketManager();
export default socketManager;