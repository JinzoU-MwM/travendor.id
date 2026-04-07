import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from '../../services/email.service';

// Create a mock Resend instance
const mockResendEmailsSend = jest.fn();
const mockResend = {
  emails: {
    send: mockResendEmailsSend,
  },
};

// Mock the Resend module
jest.mock('resend', () => {
  return {
    Resend: jest.fn().mockImplementation(() => mockResend),
  };
});

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe('EmailService', () => {
  let service: EmailService;
  let mockResend: any;
  let mockPrisma: any;

  beforeEach(async () => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Set environment variables for testing
    process.env.RESEND_API_KEY = 'test-api-key';
    process.env.RESEND_FROM_EMAIL = 'test@travendor.id';
    process.env.RESEND_FROM_NAME = 'Travendor Test';
    process.env.APP_BASE_URL = 'http://localhost:3000';

    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    const module: TestingModule = await Test.createTestingModule({
      providers: [EmailService],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  describe('sendDraftReminder', () => {
    it('should send draft reminder email successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-123' },
      });

      const result = await service.sendDraftReminder('buyer@example.com', {
        userName: 'John Doe',
        draftCount: 3,
        userId: 'user-123',
      });

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('email-123');
      expect(mockResendEmailsSend).toHaveBeenCalledWith(
        expect.objectContaining({
          to: ['buyer@example.com'],
          subject: 'Anda memiliki 3 inquiry draft yang belum dikirim',
        })
      );
    });

    it('should not send email if user has opted out', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: false },
      });

      const result = await service.sendDraftReminder('buyer@example.com', {
        userName: 'John Doe',
        draftCount: 3,
        userId: 'user-123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('User opted out');
      expect(mockResendEmailsSend).not.toHaveBeenCalled();
    });

    it('should handle Resend API errors gracefully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockRejectedValue(new Error('API Error'));

      const result = await service.sendDraftReminder('buyer@example.com', {
        userName: 'John Doe',
        draftCount: 3,
        userId: 'user-123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('API Error');
    });

    it('should send email without userId check when not provided', async () => {
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-123' },
      });

      const result = await service.sendDraftReminder('buyer@example.com', {
        userName: 'John Doe',
        draftCount: 2,
      });

      expect(result.success).toBe(true);
      expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    });
  });

  describe('sendNewQuotesNotification', () => {
    it('should send new quotes notification email successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-456' },
      });

      const result = await service.sendNewQuotesNotification('buyer@example.com', {
        userName: 'Jane Doe',
        quoteCount: 2,
        inquiryTitle: 'Trip ke Bali',
        userId: 'user-456',
      });

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('email-456');
      expect(mockResendEmailsSend).toHaveBeenCalledWith(
        expect.objectContaining({
          to: ['buyer@example.com'],
          subject: 'Anda mendapat 2 penawaran baru',
        })
      );
    });

    it('should include inquiry title in email content', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-789' },
      });

      await service.sendNewQuotesNotification('buyer@example.com', {
        userName: 'Jane Doe',
        quoteCount: 1,
        inquiryTitle: 'Honeymoon ke Jepang',
        userId: 'user-789',
      });

      const sentEmail = mockResendEmailsSend.mock.calls[0][0];
      expect(sentEmail.html).toContain('Honeymoon ke Jepang');
    });
  });

  describe('sendBuyerWeeklySummary', () => {
    it('should send buyer weekly summary email successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-weekly-1' },
      });

      const result = await service.sendBuyerWeeklySummary('buyer@example.com', {
        userName: 'John Buyer',
        stats: {
          newInquiries: 5,
          pendingResponses: 2,
          newQuotes: 3,
          completedDeals: 1,
        },
        period: '1-7 April 2026',
        userId: 'user-buyer-1',
      });

      expect(result.success).toBe(true);
      expect(mockResendEmailsSend).toHaveBeenCalledWith(
        expect.objectContaining({
          subject: 'Ringkasan mingguan Travendor Anda',
        })
      );
    });

    it('should include stats in email content', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-weekly-2' },
      });

      await service.sendBuyerWeeklySummary('buyer@example.com', {
        userName: 'John Buyer',
        stats: {
          newInquiries: 10,
          pendingResponses: 5,
          newQuotes: 7,
          completedDeals: 2,
        },
        period: '1-7 April 2026',
        userId: 'user-buyer-2',
      });

      const sentEmail = mockResendEmailsSend.mock.calls[0][0];
      expect(sentEmail.html).toContain('10'); // newInquiries
      expect(sentEmail.html).toContain('5'); // pendingResponses
      expect(sentEmail.html).toContain('7'); // newQuotes
      expect(sentEmail.html).toContain('2'); // completedDeals
    });
  });

  describe('sendVendorWeeklySummary', () => {
    it('should send vendor weekly summary email successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-vendor-1' },
      });

      const result = await service.sendVendorWeeklySummary('vendor@example.com', {
        userName: 'Vendor Company',
        stats: {
          newInquiries: 15,
          respondedInquiries: 12,
          pendingQuotes: 3,
          responseRate: 80,
        },
        period: '1-7 April 2026',
        userId: 'user-vendor-1',
      });

      expect(result.success).toBe(true);
      expect(mockResendEmailsSend).toHaveBeenCalledWith(
        expect.objectContaining({
          to: ['vendor@example.com'],
        })
      );
    });

    it('should calculate response rate correctly', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'email-vendor-2' },
      });

      await service.sendVendorWeeklySummary('vendor@example.com', {
        userName: 'Vendor Company',
        stats: {
          newInquiries: 20,
          respondedInquiries: 15,
          pendingQuotes: 5,
          responseRate: 75,
        },
        period: '1-7 April 2026',
        userId: 'user-vendor-2',
      });

      const sentEmail = mockResendEmailsSend.mock.calls[0][0];
      expect(sentEmail.html).toContain('75%');
    });
  });

  describe('sendDraftRemindersBatch', () => {
    it('should send multiple draft reminders successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'batch-email-1' },
      });

      const recipients = [
        {
          email: 'buyer1@example.com',
          userName: 'Buyer One',
          draftCount: 2,
          userId: 'user-1',
        },
        {
          email: 'buyer2@example.com',
          userName: 'Buyer Two',
          draftCount: 1,
          userId: 'user-2',
        },
        {
          email: 'buyer3@example.com',
          userName: 'Buyer Three',
          draftCount: 4,
          userId: 'user-3',
        },
      ];

      const result = await service.sendDraftRemindersBatch(recipients);

      expect(result.success).toBe(3);
      expect(result.failed).toBe(0);
      expect(mockResendEmailsSend).toHaveBeenCalledTimes(3);
    });

    it('should handle partial failures in batch send', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend
        .mockResolvedValueOnce({ data: { id: 'email-1' } })
        .mockRejectedValueOnce(new Error('API Error'))
        .mockResolvedValueOnce({ data: { id: 'email-3' } });

      const recipients = [
        {
          email: 'buyer1@example.com',
          userName: 'Buyer One',
          draftCount: 2,
          userId: 'user-1',
        },
        {
          email: 'buyer2@example.com',
          userName: 'Buyer Two',
          draftCount: 1,
          userId: 'user-2',
        },
        {
          email: 'buyer3@example.com',
          userName: 'Buyer Three',
          draftCount: 4,
          userId: 'user-3',
        },
      ];

      const result = await service.sendDraftRemindersBatch(recipients);

      expect(result.success).toBe(2);
      expect(result.failed).toBe(1);
    });
  });

  describe('sendNewQuotesNotificationsBatch', () => {
    it('should send multiple quotes notifications successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: { enabled: true },
      });
      mockResendEmailsSend.mockResolvedValue({
        data: { id: 'quotes-email-1' },
      });

      const recipients = [
        {
          email: 'buyer1@example.com',
          userName: 'Buyer One',
          quoteCount: 2,
          inquiryTitle: 'Trip 1',
          userId: 'user-1',
        },
        {
          email: 'buyer2@example.com',
          userName: 'Buyer Two',
          quoteCount: 1,
          inquiryTitle: 'Trip 2',
          userId: 'user-2',
        },
      ];

      const result = await service.sendNewQuotesNotificationsBatch(recipients);

      expect(result.success).toBe(2);
      expect(result.failed).toBe(0);
      expect(mockResendEmailsSend).toHaveBeenCalledTimes(2);
    });
  });

  describe('updateEmailPreferences', () => {
    it('should update user email preferences', async () => {
      mockPrisma.user.update.mockResolvedValue({
        id: 'user-123',
        emailPreferences: {
          enabled: false,
          draftReminders: false,
        },
      });

      await service.updateEmailPreferences('user-123', {
        enabled: false,
        draftReminders: false,
      });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          emailPreferences: {
            enabled: false,
            draftReminders: false,
          },
        },
      });
    });

    it('should handle database errors when updating preferences', async () => {
      mockPrisma.user.update.mockRejectedValue(new Error('Database error'));

      await expect(
        service.updateEmailPreferences('user-123', { enabled: false })
      ).rejects.toThrow('Database error');
    });
  });

  describe('getEmailPreferences', () => {
    it('should return user email preferences', async () => {
      const mockPreferences = {
        enabled: true,
        draftReminders: true,
        quoteNotifications: false,
        weeklySummary: true,
      };

      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: mockPreferences,
      });

      const result = await service.getEmailPreferences('user-123');

      expect(result).toEqual(mockPreferences);
    });

    it('should return default preferences when user has none', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        emailPreferences: null,
      });

      const result = await service.getEmailPreferences('user-123');

      expect(result).toEqual({
        enabled: true,
        draftReminders: true,
        quoteNotifications: true,
        weeklySummary: true,
      });
    });

    it('should return default preferences when user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      const result = await service.getEmailPreferences('nonexistent-user');

      expect(result).toEqual({
        enabled: true,
        draftReminders: true,
        quoteNotifications: true,
        weeklySummary: true,
      });
    });
  });

  describe('email service disabled', () => {
    let disabledService: EmailService;

    beforeEach(async () => {
      delete process.env.RESEND_API_KEY;

      const module: TestingModule = await Test.createTestingModule({
        providers: [EmailService],
      }).compile();

      disabledService = module.get<EmailService>(EmailService);
    });

    it('should not send emails when disabled', async () => {
      const result = await disabledService.sendDraftReminder('buyer@example.com', {
        userName: 'John Doe',
        draftCount: 3,
        userId: 'user-123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email service disabled');
      expect(mockResendEmailsSend).not.toHaveBeenCalled();
    });
  });
});
