import { Injectable, Logger } from '@nestjs/common';
import { SocketService } from './socket.service';

interface TypingState {
  inquiryId: string;
  userId: string;
  timeout: NodeJS.Timeout;
}

@Injectable()
export class TypingService {
  private readonly logger = new Logger(TypingService.name);
  private readonly typingStates = new Map<string, TypingState>();
  private readonly TYPING_TIMEOUT = 3000; // 3 seconds

  constructor(private readonly socketService: SocketService) {}

  setTyping(inquiryId: string, userId: string) {
    const key = `${inquiryId}:${userId}`;

    // Clear existing timeout if any
    const existing = this.typingStates.get(key);
    if (existing) {
      clearTimeout(existing.timeout);
    }

    // Set new timeout to auto-remove typing state
    const timeout = setTimeout(() => {
      this.removeTyping(inquiryId, userId);
    }, this.TYPING_TIMEOUT);

    this.typingStates.set(key, { inquiryId, userId, timeout });

    // Broadcast typing start to inquiry room
    this.socketService.emitToInquiry(inquiryId, 'typing:start', {
      inquiryId,
      userId,
      timestamp: new Date().toISOString(),
    });

    this.logger.debug(`User ${userId} started typing in inquiry ${inquiryId}`);
  }

  removeTyping(inquiryId: string, userId: string) {
    const key = `${inquiryId}:${userId}`;
    const typingState = this.typingStates.get(key);

    if (typingState) {
      clearTimeout(typingState.timeout);
      this.typingStates.delete(key);

      // Broadcast typing stop to inquiry room
      this.socketService.emitToInquiry(inquiryId, 'typing:stop', {
        inquiryId,
        userId,
        timestamp: new Date().toISOString(),
      });

      this.logger.debug(`User ${userId} stopped typing in inquiry ${inquiryId}`);
    }
  }

  getTypingUsers(inquiryId: string): string[] {
    const typingUsers: string[] = [];

    for (const [key, state] of this.typingStates.entries()) {
      if (state.inquiryId === inquiryId) {
        typingUsers.push(state.userId);
      }
    }

    return typingUsers;
  }

  getTypingState(inquiryId: string, userId: string): boolean {
    const key = `${inquiryId}:${userId}`;
    return this.typingStates.has(key);
  }
}
