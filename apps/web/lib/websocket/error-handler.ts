'use client';

import { Socket } from 'socket.io-client';

export interface WSError {
  message: string;
  code: string;
  timestamp: string;
}

export class WebSocketErrorHandler {
  private static instance: WebSocketErrorHandler;
  private errorListeners = new Set<(error: WSError) => void>();
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;

  private constructor() {}

  static getInstance(): WebSocketErrorHandler {
    if (!WebSocketErrorHandler.instance) {
      WebSocketErrorHandler.instance = new WebSocketErrorHandler();
    }
    return WebSocketErrorHandler.instance;
  }

  setupErrorHandling(socket: Socket) {
    socket.on('connect_error', (error) => {
      this.handleError({
        message: 'Connection failed',
        code: 'CONNECT_ERROR',
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', (reason) => {
      this.handleError({
        message: `Disconnected: ${reason}`,
        code: 'DISCONNECT',
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('error', (error: WSError) => {
      this.handleError(error);
    });

    socket.on('reconnect_attempt', (attempt) => {
      this.reconnectAttempts = attempt;
      console.log(`Reconnection attempt ${attempt}/${this.maxReconnectAttempts}`);
    });

    socket.on('reconnect_failed', () => {
      this.handleError({
        message: 'Failed to reconnect after maximum attempts',
        code: 'RECONNECT_FAILED',
        timestamp: new Date().toISOString(),
      });
    });
  }

  private handleError(error: WSError) {
    this.errorListeners.forEach((listener) => listener(error));
  }

  onError(callback: (error: WSError) => void): () => void {
    this.errorListeners.add(callback);

    return () => {
      this.errorListeners.delete(callback);
    };
  }

  shouldReconnect(error: WSError): boolean {
    // Don't reconnect on authentication errors
    if (error.code === 'AUTH_FAILED' || error.code === 'UNAUTHORIZED') {
      return false;
    }

    // Reconnect on network errors
    return true;
  }

  getReconnectAttempts(): number {
    return this.reconnectAttempts;
  }
}

export const wsErrorHandler = WebSocketErrorHandler.getInstance();
