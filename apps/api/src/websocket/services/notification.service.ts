import { Injectable, Logger } from '@nestjs/common';
import { prisma } from '../../lib/prisma';
import { SocketService } from './socket.service';

export enum NotificationType {
  INQUIRY_NEW = 'inquiry_new',
  INQUIRY_MESSAGE = 'inquiry_message',
  INQUIRY_STATUS = 'inquiry_status',
  REVIEW_RECEIVED = 'review_received',
  PLATFORM_ANNOUNCEMENT = 'platform_announcement',
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private readonly socketService: SocketService) {}

  async createNotification(data: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: any;
  }) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId: data.userId,
          type: data.type,
          title: data.title,
          message: data.message,
          data: data.data,
        },
      });

      // Send real-time notification to user
      this.socketService.emitToUser(data.userId, 'notification:new', notification);

      this.logger.log(`Notification created for user ${data.userId}: ${data.title}`);
      return notification;
    } catch (error) {
      this.logger.error('Failed to create notification', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async getUserNotifications(
    userId: string,
    options: { unreadOnly?: boolean; limit?: number } = {}
  ) {
    try {
      const { unreadOnly = false, limit = 50 } = options;

      const notifications = await prisma.notification.findMany({
        where: {
          userId,
          ...(unreadOnly && { read: false }),
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return notifications;
    } catch (error) {
      this.logger.error('Failed to get user notifications', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async markAsRead(notificationId: string, userId: string) {
    try {
      const notification = await prisma.notification.update({
        where: {
          id: notificationId,
          userId, // Ensure user can only mark their own notifications
        },
        data: {
          read: true,
          readAt: new Date(),
        },
      });

      this.logger.log(`Notification ${notificationId} marked as read`);
      return notification;
    } catch (error) {
      this.logger.error('Failed to mark notification as read', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async markAllAsRead(userId: string) {
    try {
      const result = await prisma.notification.updateMany({
        where: {
          userId,
          read: false,
        },
        data: {
          read: true,
          readAt: new Date(),
        },
      });

      this.logger.log(`Marked ${result.count} notifications as read for user ${userId}`);
      return result;
    } catch (error) {
      this.logger.error('Failed to mark all notifications as read', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async getUnreadCount(userId: string): Promise<number> {
    try {
      const count = await prisma.notification.count({
        where: {
          userId,
          read: false,
        },
      });

      return count;
    } catch (error) {
      this.logger.error('Failed to get unread count', error instanceof Error ? error.stack : String(error));
      return 0;
    }
  }

  // Helper methods for common notification types
  async notifyNewInquiry(inquiryId: string, vendorId: string) {
    return this.createNotification({
      userId: vendorId,
      type: NotificationType.INQUIRY_NEW,
      title: 'Inquiry Baru',
      message: 'Anda menerima inquiry baru. Cek dashboard untuk detail.',
      data: { inquiryId },
    });
  }

  async notifyNewMessage(inquiryId: string, recipientId: string, senderName: string) {
    return this.createNotification({
      userId: recipientId,
      type: NotificationType.INQUIRY_MESSAGE,
      title: 'Pesan Baru',
      message: `${senderName} mengirim pesan di inquiry #${inquiryId}.`,
      data: { inquiryId },
    });
  }

  async notifyReviewReceived(vendorId: string, rating: number) {
    return this.createNotification({
      userId: vendorId,
      type: NotificationType.REVIEW_RECEIVED,
      title: 'Review Baru',
      message: `Anda menerima review ${rating} bintang dari buyer.`,
      data: { rating },
    });
  }
}
