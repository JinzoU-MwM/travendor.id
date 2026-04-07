import { describe, it, expect, vi } from 'vitest';
import { SocketClient } from './socket.client';

// Mock socket.io-client
vi.mock('socket.io-client', () => ({
  io: vi.fn(() => ({
    connected: false,
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
  })),
}));

describe('SocketClient', () => {
  it('should export singleton instance', () => {
    expect(SocketClient).toBeDefined();
    expect(typeof SocketClient).toBe('object');
  });

  it('should have connect method', () => {
    expect(typeof SocketClient.connect).toBe('function');
  });

  it('should have disconnect method', () => {
    expect(typeof SocketClient.disconnect).toBe('function');
  });

  it('should have isConnected method', () => {
    expect(typeof SocketClient.isConnected).toBe('function');
  });

  it('should have on and off event methods', () => {
    expect(typeof SocketClient.on).toBe('function');
    expect(typeof SocketClient.off).toBe('function');
  });

  it('should have emit method', () => {
    expect(typeof SocketClient.emit).toBe('function');
  });

  it('should have inquiry-specific methods', () => {
    expect(typeof SocketClient.joinInquiry).toBe('function');
    expect(typeof SocketClient.leaveInquiry).toBe('function');
    expect(typeof SocketClient.sendMessage).toBe('function');
    expect(typeof SocketClient.startTyping).toBe('function');
    expect(typeof SocketClient.stopTyping).toBe('function');
  });

  it('should return false for isConnected when not connected', () => {
    expect(SocketClient.isConnected()).toBe(false);
  });

  it('should call connect method without throwing', () => {
    expect(() => SocketClient.connect()).not.toThrow();
  });
});
