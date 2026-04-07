import { Injectable, Logger } from '@nestjs/common';
import { prisma } from '../lib/prisma';
import { NotificationService, NotificationType } from '../websocket/services/notification.service';

@Injectable()
export class VendorReminderService {
  private readonly logger = new Logger(VendorReminderService.name);

  constructor(private readonly notificationService: NotificationService) {}

  async checkUnrespondedInquiries() {
    try {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);

      // 2-hour gentle reminder
      const gentleReminders = await prisma!.inquiry.findMany({
        where: {
          status: 'NEW',
          createdAt: { lte: twoHoursAgo },
          createdAt: { gte: sixHoursAgo }, // Only send gentle reminder if not yet escalated
          chatMessages: { none: {} }, // No chat messages from vendor
        },
        include: {
          buyerOrganization: {
            select: {
              name: true,
            },
          },
          vendor: {
            include: {
              organization: {
                include: {
                  memberships: {
                    where: {
                      role: 'VENDOR',
                    },
                    include: {
                      user: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      this.logger.log(`Found ${gentleReminders.length} inquiries for gentle reminder (2 hours)`);

      for (const inquiry of gentleReminders) {
        await this.sendGentleReminder(inquiry);
      }

      // 6-hour escalation
      const escalatedReminders = await prisma!.inquiry.findMany({
        where: {
          status: 'NEW',
          createdAt: { lte: sixHoursAgo },
          chatMessages: { none: {} }, // No chat messages from vendor
        },
        include: {
          buyerOrganization: {
            select: {
              name: true,
            },
          },
          vendor: {
            include: {
              organization: {
                include: {
                  memberships: {
                    where: {
                      role: 'VENDOR',
                    },
                    include: {
                      user: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      this.logger.log(`Found ${escalatedReminders.length} inquiries for escalated reminder (6 hours)`);

      for (const inquiry of escalatedReminders) {
        await this.sendEscalatedReminder(inquiry);
      }

      return {
        gentleReminders: gentleReminders.length,
        escalatedReminders: escalatedReminders.length,
      };
    } catch (error) {
      this.logger.error('Failed to check unresponded inquiries', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  private async sendGentleReminder(inquiry: any) {
    try {
      const vendorMemberships = inquiry.vendor.organization.memberships;

      if (!vendorMemberships || vendorMemberships.length === 0) {
        this.logger.warn(`No vendor members found for inquiry ${inquiry.id}`);
        return;
      }

      // Send notification to all vendor members
      for (const membership of vendorMemberships) {
        await this.notificationService.createNotification({
          userId: membership.user.id,
          type: NotificationType.INQUIRY_NEW,
          title: 'Inquiry Baru Menunggu Respon',
          message: `Anda memiliki inquiry baru dari ${inquiry.buyerOrganization.name} yang belum direspon. Mohon segera berikan respon.`,
          data: {
            inquiryId: inquiry.id,
            vendorId: inquiry.vendorId,
            reminderType: 'gentle',
          },
        });
      }

      this.logger.log(`Gentle reminder sent for inquiry ${inquiry.id}`);
    } catch (error) {
      this.logger.error(`Failed to send gentle reminder for inquiry ${inquiry.id}`, error instanceof Error ? error.stack : String(error));
    }
  }

  private async sendEscalatedReminder(inquiry: any) {
    try {
      const vendorMemberships = inquiry.vendor.organization.memberships;

      if (!vendorMemberships || vendorMemberships.length === 0) {
        this.logger.warn(`No vendor members found for inquiry ${inquiry.id}`);
        return;
      }

      // Send escalation notification to all vendor members
      for (const membership of vendorMemberships) {
        await this.notificationService.createNotification({
          userId: membership.user.id,
          type: NotificationType.INQUIRY_NEW,
          title: '⚠️ Inquiry Belum Direspon - Prioritas Tinggi',
          message: `Inquiry dari ${inquiry.buyerOrganization.name} sudah belum direspon selama 6+ jam. Buyer mungkin sedang menunggu respon Anda. Segera hubungi buyer untuk meningkatkan peluang konversi.`,
          data: {
            inquiryId: inquiry.id,
            vendorId: inquiry.vendorId,
            reminderType: 'escalated',
          },
        });
      }

      this.logger.log(`Escalated reminder sent for inquiry ${inquiry.id}`);
    } catch (error) {
      this.logger.error(`Failed to send escalated reminder for inquiry ${inquiry.id}`, error instanceof Error ? error.stack : String(error));
    }
  }

  async getReminderStats() {
    try {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);

      const [totalNew, needsGentleReminder, needsEscalatedReminder] = await Promise.all([
        prisma!.inquiry.count({
          where: { status: 'NEW' },
        }),
        prisma!.inquiry.count({
          where: {
            status: 'NEW',
            createdAt: { lte: twoHoursAgo },
            createdAt: { gte: sixHoursAgo },
            chatMessages: { none: {} },
          },
        }),
        prisma!.inquiry.count({
          where: {
            status: 'NEW',
            createdAt: { lte: sixHoursAgo },
            chatMessages: { none: {} },
          },
        }),
      ]);

      return {
        totalNew,
        needsGentleReminder,
        needsEscalatedReminder,
      };
    } catch (error) {
      this.logger.error('Failed to get reminder stats', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }
}
