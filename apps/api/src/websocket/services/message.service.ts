import { Injectable, Logger } from '@nestjs/common';
import { prisma } from '../../lib/prisma';

@Injectable()
export class MessageService {
  private readonly logger = new Logger(MessageService.name);

  async createMessage(data: {
    inquiryId: string;
    senderId: string;
    content: string;
    type?: string;
    metadata?: any;
  }) {
    if (!prisma) {
      throw new Error('Database not available');
    }

    try {
      const message = await prisma.message.create({
        data: {
          inquiryId: data.inquiryId,
          senderId: data.senderId,
          content: data.content,
          type: data.type || 'text',
          metadata: data.metadata,
        },
        include: {
          sender: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      this.logger.log(`Message created: ${message.id}`);
      return message;
    } catch (error) {
      this.logger.error('Failed to create message', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async getInquiryMessages(inquiryId: string, limit = 50) {
    if (!prisma) {
      throw new Error('Database not available');
    }

    try {
      const messages = await prisma.message.findMany({
        where: { inquiryId },
        include: {
          sender: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
        take: limit,
      });

      return messages;
    } catch (error) {
      this.logger.error('Failed to get inquiry messages', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async markMessageAsRead(messageId: string, userId: string) {
    if (!prisma) {
      throw new Error('Database not available');
    }

    try {
      const message = await prisma.message.update({
        where: { id: messageId },
        data: {
          read: true,
          readAt: new Date(),
        },
      });

      this.logger.log(`Message ${messageId} marked as read by ${userId}`);
      return message;
    } catch (error) {
      this.logger.error('Failed to mark message as read', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  async getUnreadMessageCount(inquiryId: string, userId: string) {
    if (!prisma) {
      throw new Error('Database not available');
    }

    try {
      const count = await prisma.message.count({
        where: {
          inquiryId,
          senderId: { not: userId }, // Not sent by the user
          read: false,
        },
      });

      return count;
    } catch (error) {
      this.logger.error('Failed to get unread message count', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }
}
