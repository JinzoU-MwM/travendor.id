export interface SocketMessage {
  id: string;
  inquiryId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface TypingIndicator {
  inquiryId: string;
  userId: string;
  isTyping: boolean;
}

export interface PresenceUpdate {
  userId: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

export interface SocketEvents {
  // Connection events
  connect: () => void;
  disconnect: () => void;
  error: (error: any) => void;

  // Inquiry events
  'message:new': (message: SocketMessage) => void;
  'message:read': (data: { messageId: string; userId: string }) => void;
  'typing:start': (indicator: TypingIndicator) => void;
  'typing:stop': (indicator: TypingIndicator) => void;

  // Presence events
  'presence:online': (presence: PresenceUpdate) => void;
  'presence:offline': (presence: PresenceUpdate) => void;
}
