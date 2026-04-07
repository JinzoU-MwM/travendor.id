import { Injectable, Logger } from '@nestjs/common';
import { prisma } from '../../lib/prisma';
import { SocketService } from './socket.service';

@Injectable()
export class PresenceService {
  private readonly logger = new Logger(PresenceService.name);
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(private readonly socketService: SocketService) {}

  async setUserOnline(userId: string, socketId: string): Promise<void> {
    try {
      // Track socket connection
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(socketId);

      // Update presence in database
      await prisma.userPresence.upsert({
        where: { userId },
        create: {
          userId,
          status: 'online',
          lastSeen: new Date(),
          socketId,
        },
        update: {
          status: 'online',
          lastSeen: new Date(),
          socketId,
        },
      });

      // Broadcast to all connected clients
      this.socketService.emitToAll('presence:online', {
        userId,
        status: 'online',
        timestamp: new Date().toISOString(),
      });

      this.logger.log(`User ${userId} is now online`);
    } catch (error) {
      this.logger.error('Failed to set user online', error instanceof Error ? error.stack : String(error));
    }
  }

  async setUserOffline(userId: string, socketId: string): Promise<void> {
    try {
      // Remove socket connection
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.delete(socketId);

        // Only mark offline if no more active connections
        if (sockets.size === 0) {
          this.userSockets.delete(userId);

          await prisma.userPresence.update({
            where: { userId },
            data: {
              status: 'offline',
              lastSeen: new Date(),
              socketId: null,
            },
          });

          // Broadcast to all connected clients
          this.socketService.emitToAll('presence:offline', {
            userId,
            status: 'offline',
            timestamp: new Date().toISOString(),
          });

          this.logger.log(`User ${userId} is now offline`);
        }
      }
    } catch (error) {
      this.logger.error('Failed to set user offline', error instanceof Error ? error.stack : String(error));
    }
  }

  async getUserPresence(userId: string): Promise<any> {
    try {
      const presence = await prisma.userPresence.findUnique({
        where: { userId },
      });

      return presence || { status: 'offline', lastSeen: new Date() };
    } catch (error) {
      this.logger.error('Failed to get user presence', error instanceof Error ? error.stack : String(error));
      return { status: 'offline', lastSeen: new Date() };
    }
  }

  async getOnlineUsers(): Promise<string[]> {
    try {
      const onlinePresences = await prisma.userPresence.findMany({
        where: { status: 'online' },
        select: { userId: true },
      });

      return onlinePresences.map((p) => p.userId);
    } catch (error) {
      this.logger.error('Failed to get online users', error instanceof Error ? error.stack : String(error));
      return [];
    }
  }

  async setAwayStatus(userId: string): Promise<void> {
    try {
      await prisma.userPresence.update({
        where: { userId },
        data: { status: 'away' },
      });

      this.socketService.emitToAll('presence:away', {
        userId,
        status: 'away',
        timestamp: new Date().toISOString(),
      });

      this.logger.log(`User ${userId} set to away`);
    } catch (error) {
      this.logger.error('Failed to set away status', error instanceof Error ? error.stack : String(error));
    }
  }

  isUserOnline(userId: string): boolean {
    const sockets = this.userSockets.get(userId);
    return sockets ? sockets.size > 0 : false;
  }
}
