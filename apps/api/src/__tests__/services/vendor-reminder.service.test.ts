import { Test, TestingModule } from '@nestjs/testing';
import { VendorReminderService } from '../../services/vendor-reminder.service';
import { NotificationService } from '../../websocket/services/notification.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    inquiry: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

describe('VendorReminderService', () => {
  let service: VendorReminderService;
  let mockPrisma: any;
  let mockNotificationService: jest.Mocked<NotificationService>;

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();

    // Create a mock notification service
    mockNotificationService = {
      createNotification: jest.fn().mockResolvedValue({ id: 'notif1' }),
      getUserNotifications: jest.fn(),
      markAsRead: jest.fn(),
      markAllAsRead: jest.fn(),
      getUnreadCount: jest.fn(),
      notifyNewInquiry: jest.fn(),
      notifyNewMessage: jest.fn(),
      notifyReviewReceived: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VendorReminderService,
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
      ],
    }).compile();

    service = module.get<VendorReminderService>(VendorReminderService);
  });

  describe('checkUnrespondedInquiries', () => {
    it('should send gentle reminders for inquiries 2+ hours old', async () => {
      const mockInquiries = [
        {
          id: 'inq1',
          vendorId: 'vendor1',
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
          buyerOrganization: {
            name: 'Test Buyer Org',
          },
          vendor: {
            organization: {
              memberships: [
                {
                  role: 'VENDOR',
                  user: {
                    id: 'user1',
                  },
                },
              ],
            },
          },
        },
      ];

      // First call for gentle reminders (2-6 hours)
      mockPrisma.inquiry.findMany.mockResolvedValueOnce(mockInquiries);
      // Second call for escalated reminders (6+ hours) - empty
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      const result = await service.checkUnrespondedInquiries();

      expect(result).toEqual({
        gentleReminders: 1,
        escalatedReminders: 0,
      });

      expect(mockNotificationService.createNotification).toHaveBeenCalledWith({
        userId: 'user1',
        type: 'inquiry_new',
        title: 'Inquiry Baru Menunggu Respon',
        message: 'Anda memiliki inquiry baru dari Test Buyer Org yang belum direspon. Mohon segera berikan respon.',
        data: {
          inquiryId: 'inq1',
          vendorId: 'vendor1',
          reminderType: 'gentle',
        },
      });

      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledTimes(2);
    });

    it('should send escalated reminders for inquiries 6+ hours old', async () => {
      const mockInquiries = [
        {
          id: 'inq1',
          vendorId: 'vendor1',
          createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000), // 7 hours ago
          buyerOrganization: {
            name: 'Test Buyer Org',
          },
          vendor: {
            organization: {
              memberships: [
                {
                  role: 'VENDOR',
                  user: {
                    id: 'user1',
                  },
                },
              ],
            },
          },
        },
      ];

      // First call for gentle reminders - empty
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);
      // Second call for escalated reminders (6+ hours)
      mockPrisma.inquiry.findMany.mockResolvedValueOnce(mockInquiries);

      const result = await service.checkUnrespondedInquiries();

      expect(result).toEqual({
        gentleReminders: 0,
        escalatedReminders: 1,
      });

      expect(mockNotificationService.createNotification).toHaveBeenCalledWith({
        userId: 'user1',
        type: 'inquiry_new',
        title: '⚠️ Inquiry Belum Direspon - Prioritas Tinggi',
        message: 'Inquiry dari Test Buyer Org sudah belum direspon selama 6+ jam. Buyer mungkin sedang menunggu respon Anda. Segera hubungi buyer untuk meningkatkan peluang konversi.',
        data: {
          inquiryId: 'inq1',
          vendorId: 'vendor1',
          reminderType: 'escalated',
        },
      });
    });

    it('should send notifications to all vendor members', async () => {
      const mockInquiries = [
        {
          id: 'inq1',
          vendorId: 'vendor1',
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
          buyerOrganization: {
            name: 'Test Buyer Org',
          },
          vendor: {
            organization: {
              memberships: [
                {
                  role: 'VENDOR',
                  user: {
                    id: 'user1',
                  },
                },
                {
                  role: 'VENDOR',
                  user: {
                    id: 'user2',
                  },
                },
              ],
            },
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValueOnce(mockInquiries);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      await service.checkUnrespondedInquiries();

      expect(mockNotificationService.createNotification).toHaveBeenCalledTimes(2);
      expect(mockNotificationService.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user1',
        })
      );
      expect(mockNotificationService.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user2',
        })
      );
    });

    it('should handle inquiries with no vendor members gracefully', async () => {
      const mockInquiries = [
        {
          id: 'inq1',
          vendorId: 'vendor1',
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
          buyerOrganization: {
            name: 'Test Buyer Org',
          },
          vendor: {
            organization: {
              memberships: [],
            },
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValueOnce(mockInquiries);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      const result = await service.checkUnrespondedInquiries();

      expect(result).toEqual({
        gentleReminders: 1,
        escalatedReminders: 0,
      });

      // Should not call createNotification since there are no members
      expect(mockNotificationService.createNotification).not.toHaveBeenCalled();
    });

    it('should filter out inquiries that already have chat messages', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      await service.checkUnrespondedInquiries();

      // The query should filter out inquiries with chat messages
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            chatMessages: { none: {} },
          }),
        })
      );
    });
  });

  describe('getReminderStats', () => {
    it('should return statistics about unresponded inquiries', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10) // totalNew
        .mockResolvedValueOnce(5) // needsGentleReminder
        .mockResolvedValueOnce(2); // needsEscalatedReminder

      const stats = await service.getReminderStats();

      expect(stats).toEqual({
        totalNew: 10,
        needsGentleReminder: 5,
        needsEscalatedReminder: 2,
      });

      expect(mockPrisma.inquiry.count).toHaveBeenCalledTimes(3);
    });

    it('should handle errors when getting stats', async () => {
      mockPrisma.inquiry.count.mockRejectedValue(new Error('Database error'));

      await expect(service.getReminderStats()).rejects.toThrow('Database error');
    });
  });

  describe('reminder query timing', () => {
    it('should query for gentle reminders between 2-6 hours old', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      await service.checkUnrespondedInquiries();

      const gentleReminderCall = mockPrisma.inquiry.findMany.mock.calls[0][0];
      expect(gentleReminderCall.where.createdAt.lte).toBeDefined();
      expect(gentleReminderCall.where.createdAt.gte).toBeDefined();
    });

    it('should query for escalated reminders 6+ hours old', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      await service.checkUnrespondedInquiries();

      const escalatedReminderCall = mockPrisma.inquiry.findMany.mock.calls[1][0];
      expect(escalatedReminderCall.where.createdAt.lte).toBeDefined();
      expect(escalatedReminderCall.where.createdAt.gte).toBeUndefined();
    });
  });
});
