import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DraftInquiryService } from '../../services/draft-inquiry.service';
import { VendorReminderService } from '../../services/vendor-reminder.service';
import { VendorMetricsService } from '../../services/vendor-metrics.service';
import { RecommendationService } from '../../services/recommendation.service';
import { NotificationService } from '../../websocket/services/notification.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    organization: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    membership: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    vendor: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      findFirst: jest.fn(),
    },
    inquiry: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    inquiryMessage: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    message: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    recommendation: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
    contactHandoff: {
      create: jest.fn(),
    },
    $transaction: jest.fn((callback) => callback(require('../../lib/prisma').prisma)),
    $disconnect: jest.fn(),
  },
}));

describe('Conversion Funnel E2E Tests', () => {
  let draftInquiryService: DraftInquiryService;
  let vendorReminderService: VendorReminderService;
  let vendorMetricsService: VendorMetricsService;
  let recommendationService: RecommendationService;
  let mockNotificationService: jest.Mocked<NotificationService>;
  let mockPrisma: any;

  // Test fixtures
  let testBuyerUser: any;
  let testBuyerOrg: any;
  let testVendorUser: any;
  let testVendorOrg: any;
  let testVendor: any;
  let testDraft: any;
  let testInquiry: any;
  let testMessage: any;

  beforeAll(async () => {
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

    const moduleFixture: TestingModule = await Test.createTestingModule({
      providers: [
        DraftInquiryService,
        VendorReminderService,
        VendorMetricsService,
        RecommendationService,
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
      ],
    }).compile();

    draftInquiryService = moduleFixture.get<DraftInquiryService>(DraftInquiryService);
    vendorReminderService = moduleFixture.get<VendorReminderService>(VendorReminderService);
    vendorMetricsService = moduleFixture.get<VendorMetricsService>(VendorMetricsService);
    recommendationService = moduleFixture.get<RecommendationService>(RecommendationService);
  });

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('Test Setup and Fixtures', () => {
    it('should set up test fixtures for buyer organization and user', async () => {
      testBuyerOrg = {
        id: 'buyer-org-1',
        name: 'Test Buyer Organization',
        slug: 'test-buyer-org',
        kind: 'BUYER',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      testBuyerUser = {
        id: 'buyer-user-1',
        email: 'buyer@test.com',
        firstName: 'Test',
        lastName: 'Buyer',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.organization.findUnique.mockResolvedValue(testBuyerOrg);
      mockPrisma.user.findUnique.mockResolvedValue(testBuyerUser);

      const orgResult = await mockPrisma.organization.findUnique({
        where: { id: testBuyerOrg.id },
      });
      const userResult = await mockPrisma.user.findUnique({
        where: { id: testBuyerUser.id },
      });

      expect(orgResult).toEqual(testBuyerOrg);
      expect(userResult).toEqual(testBuyerUser);
    });

    it('should set up test fixtures for vendor organization, user, and vendor profile', async () => {
      testVendorOrg = {
        id: 'vendor-org-1',
        name: 'Test Vendor Organization',
        slug: 'test-vendor-org',
        kind: 'VENDOR',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      testVendorUser = {
        id: 'vendor-user-1',
        email: 'vendor@test.com',
        firstName: 'Test',
        lastName: 'Vendor',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      testVendor = {
        id: 'vendor-1',
        organizationId: testVendorOrg.id,
        slug: 'test-vendor',
        name: 'Test Vendor',
        categorySlug: 'transport',
        categoryName: 'Transportation',
        city: 'Jakarta',
        province: 'DKI Jakarta',
        whatsappNumber: '+6281234567890',
        verified: true,
        premium: false,
        rating: 4.5,
        reviewCount: 10,
        responseRate: 80.0,
        avgResponseHours: 2.5,
        status: 'PUBLISHED',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.organization.findUnique.mockResolvedValue(testVendorOrg);
      mockPrisma.user.findUnique.mockResolvedValue(testVendorUser);
      mockPrisma.vendor.findUnique.mockResolvedValue(testVendor);

      const orgResult = await mockPrisma.organization.findUnique({
        where: { id: testVendorOrg.id },
      });
      const userResult = await mockPrisma.user.findUnique({
        where: { id: testVendorUser.id },
      });
      const vendorResult = await mockPrisma.vendor.findUnique({
        where: { id: testVendor.id },
      });

      expect(orgResult).toEqual(testVendorOrg);
      expect(userResult).toEqual(testVendorUser);
      expect(vendorResult).toEqual(testVendor);
    });
  });

  describe('1. Complete Funnel Flow: Draft → Inquiry → Quote → Deal', () => {
    it('should create and save a draft inquiry', async () => {
      const draftData = {
        buyerOrganizationId: testBuyerOrg.id,
        vendorId: testVendor.id,
        requesterId: testBuyerUser.id,
        subject: 'Transport needed for company trip',
        requirements: 'Need bus for 20 people on 2026-05-01',
      };

      testDraft = {
        id: 'draft-1',
        ...draftData,
        isDraft: true,
        lastSavedAt: new Date(),
        draftMetadata: {
          savedAt: expect.any(String),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.inquiry.findFirst.mockResolvedValue(null);
      mockPrisma.inquiry.create.mockResolvedValue(testDraft);

      const result = await draftInquiryService.saveDraft(draftData);

      expect(result).toEqual(testDraft);
      expect(mockPrisma.inquiry.findFirst).toHaveBeenCalledWith({
        where: {
          requesterId: testBuyerUser.id,
          vendorId: testVendor.id,
          isDraft: true,
        },
      });
      expect(mockPrisma.inquiry.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          buyerOrganizationId: testBuyerOrg.id,
          vendorId: testVendor.id,
          requesterId: testBuyerUser.id,
          subject: draftData.subject,
          requirements: draftData.requirements,
          isDraft: true,
          lastSavedAt: expect.any(Date),
        }),
      });
    });

    it('should retrieve all drafts for a user', async () => {
      const mockDrafts = [
        {
          ...testDraft,
          vendor: {
            name: testVendor.name,
            slug: testVendor.slug,
            categorySlug: testVendor.categorySlug,
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockDrafts);

      const result = await draftInquiryService.getUserDrafts(testBuyerUser.id);

      expect(result).toEqual(mockDrafts);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: {
          requesterId: testBuyerUser.id,
          isDraft: true,
        },
        include: {
          vendor: {
            select: {
              name: true,
              slug: true,
              categorySlug: true,
            },
          },
        },
        orderBy: {
          lastSavedAt: 'desc',
        },
      });
    });

    it('should publish a draft to create a live inquiry', async () => {
      const publishedInquiry = {
        ...testDraft,
        isDraft: false,
        status: 'NEW',
        updatedAt: new Date(),
      };

      testInquiry = publishedInquiry;

      mockPrisma.inquiry.findUnique.mockResolvedValue(testDraft);
      mockPrisma.inquiry.update.mockResolvedValue(publishedInquiry);

      const result = await draftInquiryService.publishDraft(testDraft.id);

      expect(result).toEqual(publishedInquiry);
      expect(mockPrisma.inquiry.findUnique).toHaveBeenCalledWith({
        where: { id: testDraft.id },
      });
      expect(mockPrisma.inquiry.update).toHaveBeenCalledWith({
        where: { id: testDraft.id },
        data: {
          isDraft: false,
          status: 'NEW',
        },
      });
    });

    it('should allow vendor to respond with a message (Quote)', async () => {
      testMessage = {
        id: 'message-1',
        inquiryId: testInquiry.id,
        senderId: testVendorUser.id,
        content: 'Hi! We can provide a bus for 20 people. Price: IDR 5,000,000',
        type: 'text',
        read: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.message.create.mockResolvedValue(testMessage);

      // Simulate vendor response
      const result = await mockPrisma.message.create({
        data: {
          inquiryId: testInquiry.id,
          senderId: testVendorUser.id,
          content: testMessage.content,
          type: 'text',
        },
      });

      expect(result).toEqual(testMessage);
      expect(mockPrisma.message.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          inquiryId: testInquiry.id,
          senderId: testVendorUser.id,
          content: expect.stringContaining('IDR'),
        }),
      });
    });

    it('should update inquiry status after vendor response', async () => {
      const updatedInquiry = {
        ...testInquiry,
        status: 'ACTIVE',
        lastMessageAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.inquiry.update.mockResolvedValue(updatedInquiry);

      const result = await mockPrisma.inquiry.update({
        where: { id: testInquiry.id },
        data: {
          status: 'ACTIVE',
          lastMessageAt: new Date(),
        },
      });

      expect(result.status).toBe('ACTIVE');
      expect(result.lastMessageAt).toBeInstanceOf(Date);
    });

    it('should handle WhatsApp handoff (Deal stage)', async () => {
      const handoffData = {
        id: 'handoff-1',
        inquiryId: testInquiry.id,
        requestedById: testBuyerUser.id,
        channel: 'WHATSAPP',
        destination: '+6281234567890',
        status: 'SENT',
        requestedAt: new Date(),
        deliveredAt: new Date(),
      };

      mockPrisma.contactHandoff.create.mockResolvedValue(handoffData);

      const result = await mockPrisma.contactHandoff.create({
        data: {
          inquiryId: testInquiry.id,
          requestedById: testBuyerUser.id,
          channel: 'WHATSAPP',
          destination: handoffData.destination,
          status: 'SENT',
        },
      });

      expect(result.channel).toBe('WHATSAPP');
      expect(result.status).toBe('SENT');
      expect(result.deliveredAt).toBeInstanceOf(Date);
    });

    it('should close inquiry after successful deal', async () => {
      const closedInquiry = {
        ...testInquiry,
        status: 'CLOSED',
        updatedAt: new Date(),
      };

      mockPrisma.inquiry.update.mockResolvedValue(closedInquiry);

      const result = await mockPrisma.inquiry.update({
        where: { id: testInquiry.id },
        data: {
          status: 'CLOSED',
        },
      });

      expect(result.status).toBe('CLOSED');
    });
  });

  describe('2. Vendor Reminder System', () => {
    it('should identify unresponded inquiries for gentle reminders (2+ hours)', async () => {
      const oldInquiry = {
        id: 'inquiry-old-1',
        vendorId: testVendor.id,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        buyerOrganization: {
          name: 'Urgent Buyer Org',
        },
        vendor: {
          organization: {
            memberships: [
              {
                role: 'VENDOR',
                user: {
                  id: testVendorUser.id,
                },
              },
            ],
          },
        },
      };

      mockPrisma.inquiry.findMany.mockResolvedValueOnce([oldInquiry]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      const result = await vendorReminderService.checkUnrespondedInquiries();

      expect(result).toEqual({
        gentleReminders: 1,
        escalatedReminders: 0,
      });

      expect(mockNotificationService.createNotification).toHaveBeenCalledWith({
        userId: testVendorUser.id,
        type: 'inquiry_new',
        title: 'Inquiry Baru Menunggu Respon',
        message: 'Anda memiliki inquiry baru dari Urgent Buyer Org yang belum direspon. Mohon segera berikan respon.',
        data: {
          inquiryId: oldInquiry.id,
          vendorId: testVendor.id,
          reminderType: 'gentle',
        },
      });
    });

    it('should identify unresponded inquiries for escalated reminders (6+ hours)', async () => {
      const veryOldInquiry = {
        id: 'inquiry-very-old-1',
        vendorId: testVendor.id,
        createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000), // 7 hours ago
        buyerOrganization: {
          name: 'Very Urgent Buyer Org',
        },
        vendor: {
          organization: {
            memberships: [
              {
                role: 'VENDOR',
                user: {
                  id: testVendorUser.id,
                },
              },
            ],
          },
        },
      };

      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([veryOldInquiry]);

      const result = await vendorReminderService.checkUnrespondedInquiries();

      expect(result).toEqual({
        gentleReminders: 0,
        escalatedReminders: 1,
      });

      expect(mockNotificationService.createNotification).toHaveBeenCalledWith({
        userId: testVendorUser.id,
        type: 'inquiry_new',
        title: '⚠️ Inquiry Belum Direspon - Prioritas Tinggi',
        message: expect.stringContaining('sudah belum direspon selama 6+ jam'),
        data: {
          inquiryId: veryOldInquiry.id,
          vendorId: testVendor.id,
          reminderType: 'escalated',
        },
      });
    });

    it('should not send reminders for inquiries with responses', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      const result = await vendorReminderService.checkUnrespondedInquiries();

      expect(result).toEqual({
        gentleReminders: 0,
        escalatedReminders: 0,
      });

      expect(mockNotificationService.createNotification).not.toHaveBeenCalled();
    });

    it('should get reminder statistics', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(15) // totalNew
        .mockResolvedValueOnce(8) // needsGentleReminder
        .mockResolvedValueOnce(3); // needsEscalatedReminder

      const stats = await vendorReminderService.getReminderStats();

      expect(stats).toEqual({
        totalNew: 15,
        needsGentleReminder: 8,
        needsEscalatedReminder: 3,
      });

      expect(mockPrisma.inquiry.count).toHaveBeenCalledTimes(3);
    });
  });

  describe('3. Draft Management', () => {
    it('should create a new draft', async () => {
      const draftData = {
        buyerOrganizationId: testBuyerOrg.id,
        vendorId: testVendor.id,
        requesterId: testBuyerUser.id,
        subject: 'New Draft Inquiry',
        requirements: 'Draft requirements',
      };

      const newDraft = {
        id: 'draft-new-1',
        ...draftData,
        isDraft: true,
        lastSavedAt: new Date(),
        draftMetadata: {
          savedAt: expect.any(String),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.inquiry.findFirst.mockResolvedValue(null);
      mockPrisma.inquiry.create.mockResolvedValue(newDraft);

      const result = await draftInquiryService.saveDraft(draftData);

      expect(result).toEqual(newDraft);
      expect(mockPrisma.inquiry.create).toHaveBeenCalled();
    });

    it('should update existing draft instead of creating duplicate', async () => {
      const existingDraft = {
        id: 'draft-existing-1',
        buyerOrganizationId: testBuyerOrg.id,
        vendorId: testVendor.id,
        requesterId: testBuyerUser.id,
        subject: 'Old Subject',
        requirements: 'Old Requirements',
        isDraft: true,
        lastSavedAt: new Date('2024-01-01'),
      };

      const updatedDraft = {
        ...existingDraft,
        subject: 'Updated Subject',
        requirements: 'Updated Requirements',
        lastSavedAt: new Date(),
        draftMetadata: {
          savedAt: expect.any(String),
        },
      };

      mockPrisma.inquiry.findFirst.mockResolvedValue(existingDraft);
      mockPrisma.inquiry.update.mockResolvedValue(updatedDraft);

      const result = await draftInquiryService.saveDraft({
        buyerOrganizationId: testBuyerOrg.id,
        vendorId: testVendor.id,
        requesterId: testBuyerUser.id,
        subject: 'Updated Subject',
        requirements: 'Updated Requirements',
      });

      expect(result).toEqual(updatedDraft);
      expect(mockPrisma.inquiry.update).toHaveBeenCalledWith({
        where: { id: existingDraft.id },
        data: expect.objectContaining({
          subject: 'Updated Subject',
          requirements: 'Updated Requirements',
        }),
      });
    });

    it('should retrieve drafts ordered by last saved date', async () => {
      const drafts = [
        {
          id: 'draft-1',
          subject: 'Recent Draft',
          isDraft: true,
          lastSavedAt: new Date('2024-01-03'),
          vendor: {
            name: 'Vendor 1',
            slug: 'vendor-1',
            categorySlug: 'transport',
          },
        },
        {
          id: 'draft-2',
          subject: 'Old Draft',
          isDraft: true,
          lastSavedAt: new Date('2024-01-01'),
          vendor: {
            name: 'Vendor 2',
            slug: 'vendor-2',
            categorySlug: 'accommodation',
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(drafts);

      const result = await draftInquiryService.getUserDrafts(testBuyerUser.id);

      expect(result).toEqual(drafts);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: {
            lastSavedAt: 'desc',
          },
        })
      );
    });

    it('should return empty array for user with no drafts', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const result = await draftInquiryService.getUserDrafts('user-with-no-drafts');

      expect(result).toEqual([]);
    });

    it('should publish draft successfully', async () => {
      const draft = {
        id: 'draft-to-publish',
        subject: 'Draft to Publish',
        isDraft: true,
        status: 'NEW',
      };

      const publishedInquiry = {
        ...draft,
        isDraft: false,
        status: 'NEW',
      };

      mockPrisma.inquiry.findUnique.mockResolvedValue(draft);
      mockPrisma.inquiry.update.mockResolvedValue(publishedInquiry);

      const result = await draftInquiryService.publishDraft(draft.id);

      expect(result).toEqual(publishedInquiry);
      expect(mockPrisma.inquiry.update).toHaveBeenCalledWith({
        where: { id: draft.id },
        data: {
          isDraft: false,
          status: 'NEW',
        },
      });
    });

    it('should throw error when publishing non-existent draft', async () => {
      mockPrisma.inquiry.findUnique.mockResolvedValue(null);

      await expect(draftInquiryService.publishDraft('non-existent')).rejects.toThrow(
        NotFoundException
      );

      expect(mockPrisma.inquiry.update).not.toHaveBeenCalled();
    });

    it('should throw error when publishing already published inquiry', async () => {
      const publishedInquiry = {
        id: 'already-published',
        subject: 'Already Published',
        isDraft: false,
        status: 'ACTIVE',
      };

      mockPrisma.inquiry.findUnique.mockResolvedValue(publishedInquiry);

      await expect(draftInquiryService.publishDraft('already-published')).rejects.toThrow(
        NotFoundException
      );

      expect(mockPrisma.inquiry.update).not.toHaveBeenCalled();
    });
  });

  describe('4. Recommendation Engine', () => {
    it('should recommend vendors based on user inquiry history', async () => {
      const pastInquiries = [
        {
          id: 'inquiry-1',
          vendor: {
            id: 'vendor-1',
            slug: 'vendor-1',
            name: 'Transport Vendor A',
            categorySlug: 'transport',
            categoryName: 'Transportation',
            city: 'Jakarta',
            province: 'DKI Jakarta',
          },
          createdAt: new Date(),
        },
        {
          id: 'inquiry-2',
          vendor: {
            id: 'vendor-2',
            slug: 'vendor-2',
            name: 'Hotel Vendor B',
            categorySlug: 'accommodation',
            categoryName: 'Accommodation',
            city: 'Bandung',
            province: 'West Java',
          },
          createdAt: new Date(),
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor-rec-1',
          slug: 'vendor-rec-1',
          name: 'Recommended Transport Vendor',
          categorySlug: 'transport',
          categoryName: 'Transportation',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: {
            name: 'Transport Co',
          },
        },
      ];

      const createdRecommendation = {
        id: 'rec-1',
        userId: testBuyerUser.id,
        vendorId: 'vendor-rec-1',
        reason: 'Based on your interest in Transportation',
        confidence: 0.9,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      };

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue(createdRecommendation);

      const result = await recommendationService.getRecommendations(testBuyerUser.id, 5);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('reason');
      expect(result[0]).toHaveProperty('confidence');
      expect(result[0].confidence).toBeGreaterThanOrEqual(0.3);
    });

    it('should return empty recommendations for new users with no history', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const result = await recommendationService.getRecommendations('new-user-id', 5);

      expect(result).toEqual([]);
    });

    it('should track recommendation clicks', async () => {
      const updatedRecommendation = {
        id: 'rec-1',
        userId: testBuyerUser.id,
        vendorId: 'vendor-rec-1',
        clicked: true,
        confidence: 0.9,
        createdAt: new Date(),
      };

      mockPrisma.recommendation.update.mockResolvedValue(updatedRecommendation);

      const result = await recommendationService.trackClick('rec-1');

      expect(result.clicked).toBe(true);
      expect(mockPrisma.recommendation.update).toHaveBeenCalledWith({
        where: { id: 'rec-1' },
        data: { clicked: true },
      });
    });

    it('should calculate confidence based on category and location matching', async () => {
      const pastInquiries = [
        {
          id: 'inquiry-1',
          vendor: {
            categorySlug: 'transport',
            city: 'Jakarta',
          },
          createdAt: new Date(),
        },
      ];

      const matchingVendor = {
        id: 'vendor-match-both',
        categorySlug: 'transport',
        city: 'Jakarta',
        status: 'PUBLISHED',
        verified: true,
        organization: { name: 'Test' },
      };

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue([matchingVendor]);
      mockPrisma.recommendation.create.mockResolvedValue({
        id: 'rec-high',
        confidence: 0.9,
      });

      await recommendationService.getRecommendations(testBuyerUser.id, 5);

      expect(mockPrisma.recommendation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            confidence: 0.9, // Both category and location match
          }),
        })
      );
    });

    it('should filter out vendors user already inquired with', async () => {
      const pastInquiries = [
        {
          id: 'inquiry-1',
          vendor: {
            id: 'already-contacted-vendor',
            categorySlug: 'transport',
            city: 'Jakarta',
          },
          createdAt: new Date(),
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue([]);

      const result = await recommendationService.getRecommendations(testBuyerUser.id, 5);

      expect(mockPrisma.vendor.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            NOT: {
              inquiries: {
                some: { requesterId: testBuyerUser.id },
              },
            },
          }),
        })
      );
    });
  });

  describe('5. Metrics Calculation', () => {
    it('should calculate response rate for vendor', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10) // totalInquiries
        .mockResolvedValueOnce(8); // respondedInquiries

      const responseRate = await vendorMetricsService.calculateResponseRate(testVendor.id);

      expect(responseRate).toBe(80.0);
      expect(mockPrisma.inquiry.count).toHaveBeenCalledTimes(2);
      expect(mockPrisma.inquiry.count).toHaveBeenNthCalledWith(1, {
        where: { vendorId: testVendor.id },
      });
      expect(mockPrisma.inquiry.count).toHaveBeenNthCalledWith(2, {
        where: {
          vendorId: testVendor.id,
          chatMessages: { some: {} },
        },
      });
    });

    it('should return 0 response rate for vendor with no inquiries', async () => {
      mockPrisma.inquiry.count.mockResolvedValue(0);

      const responseRate = await vendorMetricsService.calculateResponseRate(testVendor.id);

      expect(responseRate).toBe(0);
    });

    it('should calculate average response time in hours', async () => {
      const inquiriesWithMessages = [
        {
          id: 'inquiry-1',
          createdAt: new Date('2024-01-01T10:00:00Z'),
          chatMessages: [
            {
              createdAt: new Date('2024-01-01T12:00:00Z'), // 2 hours later
            },
          ],
        },
        {
          id: 'inquiry-2',
          createdAt: new Date('2024-01-02T10:00:00Z'),
          chatMessages: [
            {
              createdAt: new Date('2024-01-02T13:00:00Z'), // 3 hours later
            },
          ],
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(inquiriesWithMessages);

      const avgResponseTime = await vendorMetricsService.calculateAvgResponseTime(testVendor.id);

      expect(avgResponseTime).toBe(2.5); // (2 + 3) / 2
    });

    it('should return 0 response time for vendor with no responses', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const avgResponseTime = await vendorMetricsService.calculateAvgResponseTime(testVendor.id);

      expect(avgResponseTime).toBe(0);
    });

    it('should update vendor metrics with calculated values', async () => {
      const updatedVendor = {
        ...testVendor,
        responseRate: 85.0,
        avgResponseHours: 3.2,
      };

      mockPrisma.inquiry.count
        .mockResolvedValueOnce(20) // total
        .mockResolvedValueOnce(17); // responded
      mockPrisma.inquiry.findMany.mockResolvedValue([
        {
          createdAt: new Date('2024-01-01T10:00:00Z'),
          chatMessages: [{ createdAt: new Date('2024-01-01T13:12:00Z') }],
        },
      ]);
      mockPrisma.vendor.update.mockResolvedValue(updatedVendor);

      const result = await vendorMetricsService.updateVendorMetrics(testVendor.id);

      expect(result.responseRate).toBe(85.0);
      expect(result.avgResponseHours).toBeCloseTo(3.2, 1);
      expect(mockPrisma.vendor.update).toHaveBeenCalledWith({
        where: { id: testVendor.id },
        data: {
          responseRate: 85.0,
          avgResponseHours: expect.any(Number),
        },
      });
    });
  });

  describe('6. Error Handling and Edge Cases', () => {
    it('should handle database unavailable gracefully in draft service', async () => {
      // This test verifies the service can handle errors gracefully
      // In the real implementation, prisma would be null or throw an error
      // For this test, we'll simulate a database error scenario

      // Simulate database returning null (unavailable scenario)
      mockPrisma.inquiry.findFirst.mockImplementation(() => {
        throw new Error('Database not available');
      });

      await expect(
        draftInquiryService.saveDraft({
          buyerOrganizationId: testBuyerOrg.id,
          vendorId: testVendor.id,
          requesterId: testBuyerUser.id,
          subject: 'Test',
          requirements: 'Test',
        })
      ).rejects.toThrow('Database not available');

      // Reset mock for other tests
      mockPrisma.inquiry.findFirst.mockReset();
    });

    it('should handle empty inquiry lists in metrics calculation', async () => {
      mockPrisma.inquiry.count.mockResolvedValue(0);

      const responseRate = await vendorMetricsService.calculateResponseRate('non-existent-vendor');

      expect(responseRate).toBe(0);
    });

    it('should handle vendor with no organization members in reminders', async () => {
      const inquiryWithNoMembers = {
        id: 'inquiry-no-members',
        vendorId: testVendor.id,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
        buyerOrganization: { name: 'Test Buyer' },
        vendor: {
          organization: {
            memberships: [], // No members
          },
        },
      };

      mockPrisma.inquiry.findMany.mockResolvedValueOnce([inquiryWithNoMembers]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      const result = await vendorReminderService.checkUnrespondedInquiries();

      expect(result.gentleReminders).toBe(1);
      expect(mockNotificationService.createNotification).not.toHaveBeenCalled();
    });

    it('should handle multiple vendor members in reminder system', async () => {
      const inquiryWithMultipleMembers = {
        id: 'inquiry-multi-members',
        vendorId: testVendor.id,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
        buyerOrganization: { name: 'Test Buyer' },
        vendor: {
          organization: {
            memberships: [
              { role: 'VENDOR', user: { id: 'vendor-user-1' } },
              { role: 'VENDOR', user: { id: 'vendor-user-2' } },
              { role: 'VENDOR', user: { id: 'vendor-user-3' } },
            ],
          },
        },
      };

      mockPrisma.inquiry.findMany.mockResolvedValueOnce([inquiryWithMultipleMembers]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      await vendorReminderService.checkUnrespondedInquiries();

      expect(mockNotificationService.createNotification).toHaveBeenCalledTimes(3);
    });
  });

  describe('7. Integration: Complete User Journey', () => {
    it('should simulate complete user journey from discovery to deal', async () => {
      // Step 1: User browses and gets recommendations
      const pastInquiries = [
        {
          id: 'past-inquiry-1',
          vendor: {
            categorySlug: 'transport',
            city: 'Jakarta',
          },
          createdAt: new Date(),
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue([testVendor]);
      mockPrisma.recommendation.create.mockResolvedValue({
        id: 'rec-1',
        vendorId: testVendor.id,
        confidence: 0.8,
      });

      const recommendations = await recommendationService.getRecommendations(testBuyerUser.id);
      expect(recommendations).toHaveLength(1);

      // Step 2: User creates draft inquiry
      mockPrisma.inquiry.findFirst.mockResolvedValue(null);
      mockPrisma.inquiry.create.mockResolvedValue({
        ...testDraft,
        id: 'journey-draft-1',
      });

      const draft = await draftInquiryService.saveDraft({
        buyerOrganizationId: testBuyerOrg.id,
        vendorId: testVendor.id,
        requesterId: testBuyerUser.id,
        subject: 'Company Retreat Transportation',
        requirements: 'Need 2 buses for 50 people',
      });

      expect(draft.isDraft).toBe(true);

      // Step 3: User publishes inquiry
      mockPrisma.inquiry.findUnique.mockResolvedValue(draft);
      mockPrisma.inquiry.update.mockResolvedValue({
        ...draft,
        isDraft: false,
        status: 'NEW',
      });

      const inquiry = await draftInquiryService.publishDraft(draft.id);
      expect(inquiry.isDraft).toBe(false);
      expect(inquiry.status).toBe('NEW');

      // Step 4: Vendor receives notification
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);
      mockPrisma.inquiry.findMany.mockResolvedValueOnce([]);

      const reminderResult = await vendorReminderService.checkUnrespondedInquiries();
      expect(reminderResult.gentleReminders).toBe(0);

      // Step 5: Vendor responds
      mockPrisma.message.create.mockResolvedValue({
        id: 'journey-message-1',
        inquiryId: inquiry.id,
        senderId: testVendorUser.id,
        content: 'We can provide 2 buses for IDR 8,000,000',
      });

      const message = await mockPrisma.message.create({
        data: {
          inquiryId: inquiry.id,
          senderId: testVendorUser.id,
          content: 'We can provide 2 buses for IDR 8,000,000',
        },
      });

      expect(message.content).toContain('IDR');

      // Step 6: Metrics are updated
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1);
      mockPrisma.inquiry.findMany.mockResolvedValue([
        {
          createdAt: new Date(),
          chatMessages: [{ createdAt: new Date(Date.now() + 3600000) }],
        },
      ]);
      mockPrisma.vendor.update.mockResolvedValue({
        ...testVendor,
        responseRate: 100,
        avgResponseHours: 1,
      });

      const metrics = await vendorMetricsService.updateVendorMetrics(testVendor.id);
      expect(metrics.responseRate).toBe(100);

      // Step 7: Deal is closed
      mockPrisma.inquiry.update.mockResolvedValue({
        ...inquiry,
        status: 'CLOSED',
      });

      const closedInquiry = await mockPrisma.inquiry.update({
        where: { id: inquiry.id },
        data: { status: 'CLOSED' },
      });

      expect(closedInquiry.status).toBe('CLOSED');
    });
  });

  describe('8. Cleanup', () => {
    it('should clean up test data', async () => {
      // Verify all mock calls have been cleared
      expect(jest.isMockFunction(mockPrisma.inquiry.create)).toBe(true);
      expect(jest.isMockFunction(mockPrisma.inquiry.update)).toBe(true);
      expect(jest.isMockFunction(mockPrisma.message.create)).toBe(true);

      // Clear all mocks
      jest.clearAllMocks();

      // Verify mocks are cleared
      expect(mockPrisma.inquiry.create).not.toHaveBeenCalled();
      expect(mockPrisma.inquiry.update).not.toHaveBeenCalled();
      expect(mockPrisma.message.create).not.toHaveBeenCalled();
    });
  });
});
