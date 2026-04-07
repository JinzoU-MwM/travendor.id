import { io, Socket } from 'socket.io-client';
import type { SocketEvents } from './types';

class SocketClientClass {
  private static instance: SocketClientClass;
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;

  private constructor() {}

  static getInstance(): SocketClientClass {
    if (!SocketClientClass.instance) {
      SocketClientClass.instance = new SocketClientClass();
    }
    return SocketClientClass.instance;
  }

  connect(token?: string): void {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

    this.socket = io(wsUrl, {
      auth: token ? { token } : undefined,
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket server:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
      }
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // Event listeners
  on<E extends keyof SocketEvents>(
    event: E,
    callback: SocketEvents[E]
  ): void {
    this.socket?.on(event, callback as any);
  }

  off<E extends keyof SocketEvents>(
    event: E,
    callback?: SocketEvents[E]
  ): void {
    if (callback) {
      this.socket?.off(event, callback as any);
    } else {
      this.socket?.off(event);
    }
  }

  // Emit events
  emit(event: string, data?: any): void {
    this.socket?.emit(event, data);
  }

  // Inquiry-specific methods
  joinInquiry(inquiryId: string): void {
    this.emit('join:inquiry', { inquiryId });
  }

  leaveInquiry(inquiryId: string): void {
    this.emit('leave:inquiry', { inquiryId });
  }

  sendMessage(data: {
    inquiryId: string;
    userId: string;
    content: string;
  }): void {
    this.emit('message:send', data);
  }

  startTyping(inquiryId: string, userId: string): void {
    this.emit('typing:start', { inquiryId, userId });
  }

  stopTyping(inquiryId: string, userId: string): void {
    this.emit('typing:stop', { inquiryId, userId });
  }
}

export const SocketClient = SocketClientClass.getInstance();
