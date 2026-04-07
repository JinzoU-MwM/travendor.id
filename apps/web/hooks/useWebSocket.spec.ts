import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWebSocket, useInquiryRealtime } from './useWebSocket';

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

// Mock the SocketClient
vi.mock('@/lib/websocket/socket.client', () => ({
  SocketClient: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    joinInquiry: vi.fn(),
    leaveInquiry: vi.fn(),
    sendMessage: vi.fn(),
    startTyping: vi.fn(),
    stopTyping: vi.fn(),
  },
}));

describe('useWebSocket', () => {
  it('should return connection state', () => {
    const { result } = renderHook(() => useWebSocket());

    expect(result.current.isConnected).toBe(false);
    expect(result.current.connectionError).toBeNull();
    expect(result.current.socket).toBeDefined();
  });
});

describe('useInquiryRealtime', () => {
  it('should return realtime inquiry state', () => {
    const { result } = renderHook(() =>
      useInquiryRealtime('inquiry-123', 'user-456')
    );

    expect(result.current.messages).toEqual([]);
    expect(result.current.typingUsers).toEqual([]);
    expect(typeof result.current.sendMessage).toBe('function');
    expect(typeof result.current.startTyping).toBe('function');
    expect(result.current.isConnected).toBe(false);
  });

  it('should provide sendMessage function', () => {
    const { result } = renderHook(() =>
      useInquiryRealtime('inquiry-123', 'user-456')
    );

    act(() => {
      result.current.sendMessage('Hello world');
    });

    // Verify the function exists and can be called
    expect(typeof result.current.sendMessage).toBe('function');
  });

  it('should provide startTyping function', () => {
    const { result } = renderHook(() =>
      useInquiryRealtime('inquiry-123', 'user-456')
    );

    act(() => {
      result.current.startTyping();
    });

    // Verify the function exists and can be called
    expect(typeof result.current.startTyping).toBe('function');
  });
});
