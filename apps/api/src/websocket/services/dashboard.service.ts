import { Injectable, Logger } from '@nestjs/common';
import { prisma } from '../../lib/prisma';
import { SocketService } from './socket.service';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);
  private stats = {
    activeUsers: 0,
    todayInquiries: 0,
    unreadMessages: 0,
    onlineVendors: 0,
  };

  constructor(private readonly socketService: SocketService) {
    // Start periodic updates
    this.startPeriodicUpdates();
  }

  async calculateStats() {
    try {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const [
        activeUsers,
        todayInquiries,
        unreadMessages,
        onlineVendors,
      ] = await Promise.all([
        this.getActiveUserCount(),
        this.getTodayInquiryCount(startOfDay),
        this.getUnreadMessageCount(),
        this.getOnlineVendorCount(),
      ]);

      this.stats = {
        activeUsers,
        todayInquiries,
        unreadMessages,
        onlineVendors,
      };

      // Broadcast updated stats
      this.socketService.emitToAll('dashboard:stats', this.stats);

      return this.stats;
    } catch (error) {
      this.logger.error('Failed to calculate stats', error instanceof Error ? error.stack : String(error));
      return this.stats;
    }
  }

  private async getActiveUserCount(): Promise<number> {
    const result = await prisma.userPresence.count({
      where: { status: 'online' },
    });
    return result;
  }

  private async getTodayInquiryCount(startOfDay: Date): Promise<number> {
    const result = await prisma.inquiry.count({
      where: {
        createdAt: {
          gte: startOfDay,
        },
      },
    });
    return result;
  }

  private async getUnreadMessageCount(): Promise<number> {
    const result = await prisma.message.count({
      where: { read: false },
    });
    return result;
  }

  private async getOnlineVendorCount(): Promise<number> {
    const result = await prisma.userPresence.count({
      where: {
        status: 'online',
        user: {
          memberships: {
            some: {
              role: 'VENDOR',
            },
          },
        },
      },
    });
    return result;
  }

  getCurrentStats() {
    return this.stats;
  }

  private startPeriodicUpdates() {
    // Update stats every 30 seconds
    setInterval(() => {
      this.calculateStats();
    }, 30000);

    // Initial calculation
    this.calculateStats();
  }
}
