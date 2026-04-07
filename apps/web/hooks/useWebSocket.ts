'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { SocketClient } from '@/lib/websocket/socket.client';
import type { SocketEvents, SocketMessage, TypingIndicator } from '@/lib/websocket/types';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    // Connect to WebSocket server
    SocketClient.connect();

    // Set up connection status listeners
    SocketClient.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
    });

    SocketClient.on('disconnect', () => {
      setIsConnected(false);
    });

    SocketClient.on('error', (error) => {
      setConnectionError(error.message || 'Connection error');
      setIsConnected(false);
    });

    // Cleanup on unmount
    return () => {
      SocketClient.disconnect();
    };
  }, []);

  return {
    isConnected,
    connectionError,
    socket: SocketClient,
  };
}

export function useInquiryRealtime(inquiryId: string, userId: string) {
  const { isConnected, socket } = useWebSocket();
  const [messages, setMessages] = useState<SocketMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());

  // Typing timeout ref
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Join inquiry room when connected
  useEffect(() => {
    if (isConnected && inquiryId) {
      socket.joinInquiry(inquiryId);
    }

    return () => {
      if (isConnected && inquiryId) {
        socket.leaveInquiry(inquiryId);
      }
    };
  }, [isConnected, inquiryId, socket]);

  // Listen for new messages
  useEffect(() => {
    const handleNewMessage = (message: SocketMessage) => {
      if (message.inquiryId === inquiryId) {
        setMessages((prev) => [...prev, message]);
      }
    };

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [inquiryId, socket]);

  // Listen for typing indicators
  useEffect(() => {
    const handleTypingStart = (indicator: TypingIndicator) => {
      if (indicator.inquiryId === inquiryId && indicator.userId !== userId) {
        setTypingUsers((prev) => new Set(prev).add(indicator.userId));
      }
    };

    const handleTypingStop = (indicator: TypingIndicator) => {
      if (indicator.inquiryId === inquiryId && indicator.userId !== userId) {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          next.delete(indicator.userId);
          return next;
        });
      }
    };

    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);

    return () => {
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
    };
  }, [inquiryId, userId, socket]);

  // Send message function
  const sendMessage = useCallback(
    (content: string) => {
      socket.sendMessage({
        inquiryId,
        userId,
        content,
      });
    },
    [inquiryId, userId, socket]
  );

  // Start typing function
  const startTyping = useCallback(() => {
    socket.startTyping(inquiryId, userId);

    // Auto-stop typing after 2 seconds
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      socket.stopTyping(inquiryId, userId);
    }, 2000);
  }, [inquiryId, userId, socket]);

  return {
    messages,
    typingUsers: Array.from(typingUsers),
    sendMessage,
    startTyping,
    isConnected,
  };
}
