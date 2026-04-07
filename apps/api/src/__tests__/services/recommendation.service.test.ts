import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationService } from '../../services/recommendation.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    inquiry: {
      findMany: jest.fn(),
    },
    vendor: {
      findMany: jest.fn(),
    },
    recommendation: {
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe('RecommendationService', () => {
  let service: RecommendationService;
  let mockPrisma: any;

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [RecommendationService],
    }).compile();

    service = module.get<RecommendationService>(RecommendationService);
  });

  describe('getRecommendations', () => {
    it('should return empty array when user has no past inquiries', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const result = await service.getRecommendations('user1');

      expect(result).toEqual([]);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: { requesterId: 'user1' },
        include: { vendor: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });
      expect(mockPrisma.vendor.findMany).not.toHaveBeenCalled();
    });

    it('should recommend vendors based on past inquiry categories', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Photography Studio A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
        {
          id: 'inquiry2',
          vendor: {
            id: 'vendor2',
            slug: 'vendor2',
            name: 'Catering Service B',
            categorySlug: 'catering',
            categoryName: 'Catering',
            city: 'Bandung',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor3',
          slug: 'vendor3',
          name: 'Photo Studio C',
          categorySlug: 'photography',
          categoryName: 'Photography',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: {
            name: 'Photo Company',
          },
        },
      ];

      const createdRecommendation = {
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor3',
        reason: 'Based on your interest in Photography',
        confidence: 0.9,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      };

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue(createdRecommendation);

      const result = await service.getRecommendations('user1');

      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: { requesterId: 'user1' },
        include: { vendor: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      expect(mockPrisma.vendor.findMany).toHaveBeenCalledWith({
        where: {
          status: 'PUBLISHED',
          verified: true,
          OR: [
            { categorySlug: { in: ['photography', 'catering'] } },
            { city: { in: ['Jakarta', 'Bandung'] } },
          ],
          NOT: {
            inquiries: {
              some: { requesterId: 'user1' },
            },
          },
        },
        take: 5,
        include: {
          organization: {
            select: { name: true },
          },
        },
      });

      expect(mockPrisma.recommendation.create).toHaveBeenCalledWith({
        data: {
          userId: 'user1',
          vendorId: 'vendor3',
          reason: 'Based on your interest in Photography',
          confidence: 0.9,
        },
      });

      expect(result).toEqual([{ ...createdRecommendation, vendor: recommendedVendors[0] }]);
    });

    it('should recommend vendors based on location when categories do not match', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor2',
          slug: 'vendor2',
          name: 'Catering Service B',
          categorySlug: 'catering',
          categoryName: 'Catering',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: {
            name: 'Catering Company',
          },
        },
      ];

      const createdRecommendation = {
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor2',
        reason: 'Popular in Jakarta',
        confidence: 0.5,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      };

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue(createdRecommendation);

      const result = await service.getRecommendations('user1');

      expect(mockPrisma.recommendation.create).toHaveBeenCalledWith({
        data: {
          userId: 'user1',
          vendorId: 'vendor2',
          reason: 'Popular in Jakarta',
          confidence: 0.5,
        },
      });

      expect(result).toHaveLength(1);
      expect(result[0].reason).toBe('Popular in Jakarta');
    });

    it('should filter out vendors the user has already inquired', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor2',
          slug: 'vendor2',
          name: 'Vendor B',
          categorySlug: 'photography',
          categoryName: 'Photography',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: {
            name: 'Company B',
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue({
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor2',
        reason: 'Based on your interest in Photography',
        confidence: 0.7,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      });

      await service.getRecommendations('user1');

      // Verify that the query excludes vendors the user has already inquired with
      expect(mockPrisma.vendor.findMany).toHaveBeenCalledWith({
        where: {
          status: 'PUBLISHED',
          verified: true,
          OR: [
            { categorySlug: { in: ['photography'] } },
            { city: { in: ['Jakarta'] } },
          ],
          NOT: {
            inquiries: {
              some: { requesterId: 'user1' },
            },
          },
        },
        take: 5,
        include: {
          organization: {
            select: { name: true },
          },
        },
      });
    });

    it('should respect custom limit parameter', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = Array.from({ length: 10 }, (_, i) => ({
        id: `vendor${i + 2}`,
        slug: `vendor${i + 2}`,
        name: `Vendor ${i + 2}`,
        categorySlug: 'photography',
        categoryName: 'Photography',
        city: 'Jakarta',
        status: 'PUBLISHED',
        verified: true,
        organization: { name: `Company ${i + 2}` },
      }));

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockImplementation((data) => ({
        id: `rec${data.data.vendorId}`,
        ...data.data,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      }));

      const result = await service.getRecommendations('user1', 10);

      expect(mockPrisma.vendor.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 10,
        }),
      );
      expect(result).toHaveLength(10);
    });

    it('should handle high confidence when both category and location match', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor2',
          slug: 'vendor2',
          name: 'Vendor B',
          categorySlug: 'photography',
          categoryName: 'Photography',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: {
            name: 'Company B',
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue({
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor2',
        reason: 'Based on your interest in Photography',
        confidence: 0.9,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      });

      const result = await service.getRecommendations('user1');

      expect(result[0].confidence).toBe(0.9);
    });

    it('should handle multiple recommendations in single call', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor2',
          slug: 'vendor2',
          name: 'Vendor B',
          categorySlug: 'photography',
          categoryName: 'Photography',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: { name: 'Company B' },
        },
        {
          id: 'vendor3',
          slug: 'vendor3',
          name: 'Vendor C',
          categorySlug: 'catering',
          categoryName: 'Catering',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: { name: 'Company C' },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create
        .mockResolvedValueOnce({
          id: 'rec1',
          userId: 'user1',
          vendorId: 'vendor2',
          reason: 'Based on your interest in Photography',
          confidence: 0.9,
          clicked: false,
          converted: false,
          createdAt: new Date(),
        })
        .mockResolvedValueOnce({
          id: 'rec2',
          userId: 'user1',
          vendorId: 'vendor3',
          reason: 'Popular in Jakarta',
          confidence: 0.5,
          clicked: false,
          converted: false,
          createdAt: new Date(),
        });

      const result = await service.getRecommendations('user1');

      expect(mockPrisma.recommendation.create).toHaveBeenCalledTimes(2);
      expect(result).toHaveLength(2);
    });
  });

  describe('determineReason', () => {
    it('should return category-based reason when category matches', () => {
      const vendor = {
        categorySlug: 'photography',
        categoryName: 'Photography',
        city: 'Jakarta',
      };

      const categories = ['photography', 'catering'];
      const locations = ['Jakarta', 'Bandung'];

      // Access private method through type assertion
      const reason = (service as any).determineReason(vendor, categories, locations);

      expect(reason).toBe('Based on your interest in Photography');
    });

    it('should return location-based reason when only location matches', () => {
      const vendor = {
        categorySlug: 'entertainment',
        categoryName: 'Entertainment',
        city: 'Jakarta',
      };

      const categories = ['photography', 'catering'];
      const locations = ['Jakarta', 'Bandung'];

      const reason = (service as any).determineReason(vendor, categories, locations);

      expect(reason).toBe('Popular in Jakarta');
    });

    it('should return default reason when neither category nor location matches', () => {
      const vendor = {
        categorySlug: 'entertainment',
        categoryName: 'Entertainment',
        city: 'Surabaya',
      };

      const categories = ['photography', 'catering'];
      const locations = ['Jakarta', 'Bandung'];

      const reason = (service as any).determineReason(vendor, categories, locations);

      expect(reason).toBe('Recommended for you');
    });
  });

  describe('calculateConfidence', () => {
    it('should return 0.9 when both category and location match', () => {
      const vendor = {
        categorySlug: 'photography',
        city: 'Jakarta',
      };

      const pastInquiries = [
        {
          vendor: {
            categorySlug: 'photography',
            city: 'Jakarta',
          },
        },
      ];

      const confidence = (service as any).calculateConfidence(vendor, pastInquiries);

      expect(confidence).toBe(0.9);
    });

    it('should return 0.7 when only category matches', () => {
      const vendor = {
        categorySlug: 'photography',
        city: 'Bandung',
      };

      const pastInquiries = [
        {
          vendor: {
            categorySlug: 'photography',
            city: 'Jakarta',
          },
        },
      ];

      const confidence = (service as any).calculateConfidence(vendor, pastInquiries);

      expect(confidence).toBe(0.7);
    });

    it('should return 0.5 when only location matches', () => {
      const vendor = {
        categorySlug: 'catering',
        city: 'Jakarta',
      };

      const pastInquiries = [
        {
          vendor: {
            categorySlug: 'photography',
            city: 'Jakarta',
          },
        },
      ];

      const confidence = (service as any).calculateConfidence(vendor, pastInquiries);

      expect(confidence).toBe(0.5);
    });

    it('should return 0.3 when neither category nor location matches', () => {
      const vendor = {
        categorySlug: 'entertainment',
        city: 'Surabaya',
      };

      const pastInquiries = [
        {
          vendor: {
            categorySlug: 'photography',
            city: 'Jakarta',
          },
        },
      ];

      const confidence = (service as any).calculateConfidence(vendor, pastInquiries);

      expect(confidence).toBe(0.3);
    });

    it('should check all past inquiries for matches', () => {
      const vendor = {
        categorySlug: 'photography',
        city: 'Bandung',
      };

      const pastInquiries = [
        {
          vendor: {
            categorySlug: 'catering',
            city: 'Jakarta',
          },
        },
        {
          vendor: {
            categorySlug: 'photography',
            city: 'Bandung',
          },
        },
      ];

      const confidence = (service as any).calculateConfidence(vendor, pastInquiries);

      expect(confidence).toBe(0.9); // Both match from second inquiry
    });

    it('should handle empty past inquiries array', () => {
      const vendor = {
        categorySlug: 'photography',
        city: 'Jakarta',
      };

      const pastInquiries: any[] = [];

      const confidence = (service as any).calculateConfidence(vendor, pastInquiries);

      expect(confidence).toBe(0.3);
    });
  });

  describe('trackClick', () => {
    it('should update recommendation clicked status to true', async () => {
      const updatedRecommendation = {
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor1',
        reason: 'Based on your interest in Photography',
        confidence: 0.7,
        clicked: true,
        converted: false,
        createdAt: new Date(),
      };

      mockPrisma.recommendation.update.mockResolvedValue(updatedRecommendation);

      const result = await service.trackClick('rec1');

      expect(mockPrisma.recommendation.update).toHaveBeenCalledWith({
        where: { id: 'rec1' },
        data: { clicked: true },
      });
      expect(result).toEqual(updatedRecommendation);
    });

    it('should handle database errors gracefully', async () => {
      mockPrisma.recommendation.update.mockRejectedValue(new Error('Recommendation not found'));

      await expect(service.trackClick('rec1')).rejects.toThrow('Recommendation not found');
    });
  });

  describe('edge cases', () => {
    it('should handle null or undefined categorySlug in vendor data', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor2',
          slug: 'vendor2',
          name: 'Vendor B',
          categorySlug: null as any,
          categoryName: 'Unknown',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: {
            name: 'Company B',
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue({
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor2',
        reason: 'Popular in Jakarta',
        confidence: 0.5,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      });

      const result = await service.getRecommendations('user1');

      expect(result).toHaveLength(1);
      expect(result[0].reason).toBe('Popular in Jakarta');
    });

    it('should handle empty arrays for categories and locations', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: null as any,
            categoryName: 'Unknown',
            city: null as any,
          },
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);

      const result = await service.getRecommendations('user1');

      expect(result).toEqual([]);
      expect(mockPrisma.vendor.findMany).not.toHaveBeenCalled();
    });

    it('should handle vendors with null organization', async () => {
      const pastInquiries = [
        {
          id: 'inquiry1',
          vendor: {
            id: 'vendor1',
            slug: 'vendor1',
            name: 'Vendor A',
            categorySlug: 'photography',
            categoryName: 'Photography',
            city: 'Jakarta',
          },
        },
      ];

      const recommendedVendors = [
        {
          id: 'vendor2',
          slug: 'vendor2',
          name: 'Vendor B',
          categorySlug: 'photography',
          categoryName: 'Photography',
          city: 'Jakarta',
          status: 'PUBLISHED',
          verified: true,
          organization: null,
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(pastInquiries);
      mockPrisma.vendor.findMany.mockResolvedValue(recommendedVendors);
      mockPrisma.recommendation.create.mockResolvedValue({
        id: 'rec1',
        userId: 'user1',
        vendorId: 'vendor2',
        reason: 'Based on your interest in Photography',
        confidence: 0.7,
        clicked: false,
        converted: false,
        createdAt: new Date(),
      });

      const result = await service.getRecommendations('user1');

      expect(result).toHaveLength(1);
      expect(result[0].vendor).toEqual(recommendedVendors[0]);
    });
  });
});
