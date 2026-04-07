import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DraftInquiryService } from '../../services/draft-inquiry.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    inquiry: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

describe('DraftInquiryService', () => {
  let service: DraftInquiryService;
  let mockPrisma: any;

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [DraftInquiryService],
    }).compile();

    service = module.get<DraftInquiryService>(DraftInquiryService);
  });

  describe('saveDraft', () => {
    it('should create a new draft when no existing draft exists', async () => {
      const mockDraft = {
        id: 'draft1',
        buyerOrganizationId: 'org1',
        vendorId: 'vendor1',
        requesterId: 'user1',
        subject: 'Test Subject',
        requirements: 'Test Requirements',
        isDraft: true,
        lastSavedAt: new Date(),
        draftMetadata: {
          savedAt: expect.any(String),
        },
      };

      mockPrisma.inquiry.findFirst.mockResolvedValue(null);
      mockPrisma.inquiry.create.mockResolvedValue(mockDraft);

      const result = await service.saveDraft({
        buyerOrganizationId: 'org1',
        vendorId: 'vendor1',
        requesterId: 'user1',
        subject: 'Test Subject',
        requirements: 'Test Requirements',
      });

      expect(result).toEqual(mockDraft);
      expect(mockPrisma.inquiry.findFirst).toHaveBeenCalledWith({
        where: {
          requesterId: 'user1',
          vendorId: 'vendor1',
          isDraft: true,
        },
      });
      expect(mockPrisma.inquiry.create).toHaveBeenCalledWith({
        data: {
          buyerOrganizationId: 'org1',
          vendorId: 'vendor1',
          requesterId: 'user1',
          subject: 'Test Subject',
          requirements: 'Test Requirements',
          isDraft: true,
          lastSavedAt: expect.any(Date),
          draftMetadata: {
            savedAt: expect.any(String),
          },
        },
      });
    });

    it('should update existing draft when one exists', async () => {
      const existingDraft = {
        id: 'draft1',
        buyerOrganizationId: 'org1',
        vendorId: 'vendor1',
        requesterId: 'user1',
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

      const result = await service.saveDraft({
        buyerOrganizationId: 'org1',
        vendorId: 'vendor1',
        requesterId: 'user1',
        subject: 'Updated Subject',
        requirements: 'Updated Requirements',
      });

      expect(result).toEqual(updatedDraft);
      expect(mockPrisma.inquiry.findFirst).toHaveBeenCalledWith({
        where: {
          requesterId: 'user1',
          vendorId: 'vendor1',
          isDraft: true,
        },
      });
      expect(mockPrisma.inquiry.update).toHaveBeenCalledWith({
        where: { id: 'draft1' },
        data: {
          buyerOrganizationId: 'org1',
          vendorId: 'vendor1',
          requesterId: 'user1',
          subject: 'Updated Subject',
          requirements: 'Updated Requirements',
          isDraft: true,
          lastSavedAt: expect.any(Date),
          draftMetadata: {
            savedAt: expect.any(String),
          },
        },
      });
    });

    it('should merge custom draft metadata with savedAt timestamp', async () => {
      const mockDraft = {
        id: 'draft1',
        buyerOrganizationId: 'org1',
        vendorId: 'vendor1',
        requesterId: 'user1',
        subject: 'Test Subject',
        requirements: 'Test Requirements',
        isDraft: true,
        lastSavedAt: new Date(),
        draftMetadata: {
          customField: 'customValue',
          savedAt: expect.any(String),
        },
      };

      mockPrisma.inquiry.findFirst.mockResolvedValue(null);
      mockPrisma.inquiry.create.mockResolvedValue(mockDraft);

      const result = await service.saveDraft({
        buyerOrganizationId: 'org1',
        vendorId: 'vendor1',
        requesterId: 'user1',
        subject: 'Test Subject',
        requirements: 'Test Requirements',
        draftMetadata: {
          customField: 'customValue',
        },
      });

      expect(result).toEqual(mockDraft);
      expect(mockPrisma.inquiry.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          draftMetadata: {
            customField: 'customValue',
            savedAt: expect.any(String),
          },
        }),
      });
    });
  });

  describe('getUserDrafts', () => {
    it('should return all drafts for a user with vendor information', async () => {
      const mockDrafts = [
        {
          id: 'draft1',
          subject: 'Draft 1',
          isDraft: true,
          lastSavedAt: new Date('2024-01-02'),
          vendor: {
            name: 'Vendor 1',
            slug: 'vendor-1',
            categorySlug: 'category-1',
          },
        },
        {
          id: 'draft2',
          subject: 'Draft 2',
          isDraft: true,
          lastSavedAt: new Date('2024-01-01'),
          vendor: {
            name: 'Vendor 2',
            slug: 'vendor-2',
            categorySlug: 'category-2',
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockDrafts);

      const result = await service.getUserDrafts('user1');

      expect(result).toEqual(mockDrafts);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: {
          requesterId: 'user1',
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

    it('should return empty array when user has no drafts', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const result = await service.getUserDrafts('user1');

      expect(result).toEqual([]);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: {
          requesterId: 'user1',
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
  });

  describe('publishDraft', () => {
    it('should publish a draft inquiry successfully', async () => {
      const draft = {
        id: 'inquiry1',
        subject: 'Test Subject',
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

      const result = await service.publishDraft('inquiry1');

      expect(result).toEqual(publishedInquiry);
      expect(mockPrisma.inquiry.findUnique).toHaveBeenCalledWith({
        where: { id: 'inquiry1' },
      });
      expect(mockPrisma.inquiry.update).toHaveBeenCalledWith({
        where: { id: 'inquiry1' },
        data: {
          isDraft: false,
          status: 'NEW',
        },
      });
    });

    it('should throw NotFoundException when draft does not exist', async () => {
      mockPrisma.inquiry.findUnique.mockResolvedValue(null);

      await expect(service.publishDraft('nonexistent')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.publishDraft('nonexistent')).rejects.toThrow(
        'Draft not found'
      );

      expect(mockPrisma.inquiry.findUnique).toHaveBeenCalledWith({
        where: { id: 'nonexistent' },
      });
      expect(mockPrisma.inquiry.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when inquiry exists but is not a draft', async () => {
      const publishedInquiry = {
        id: 'inquiry1',
        subject: 'Published Inquiry',
        isDraft: false,
        status: 'ACTIVE',
      };

      mockPrisma.inquiry.findUnique.mockResolvedValue(publishedInquiry);

      await expect(service.publishDraft('inquiry1')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.publishDraft('inquiry1')).rejects.toThrow(
        'Draft not found'
      );

      expect(mockPrisma.inquiry.findUnique).toHaveBeenCalledWith({
        where: { id: 'inquiry1' },
      });
      expect(mockPrisma.inquiry.update).not.toHaveBeenCalled();
    });
  });
});
