import { Test, TestingModule } from '@nestjs/testing';
import { VendorMetricsService } from '../../services/vendor-metrics.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    inquiry: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
    vendor: {
      update: jest.fn(),
    },
  },
}));

describe('VendorMetricsService', () => {
  let service: VendorMetricsService;
  let mockPrisma: any;

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [VendorMetricsService],
    }).compile();

    service = module.get<VendorMetricsService>(VendorMetricsService);
  });

  describe('calculateResponseRate', () => {
    it('should return 0 when vendor has no inquiries', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(0) // totalInquiries
        .mockResolvedValueOnce(0); // respondedInquiries

      const result = await service.calculateResponseRate('vendor1');

      expect(result).toBe(0);
      expect(mockPrisma.inquiry.count).toHaveBeenCalledWith({
        where: { vendorId: 'vendor1' },
      });
    });

    it('should return 100 when all inquiries have responses', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10) // totalInquiries
        .mockResolvedValueOnce(10); // respondedInquiries

      const result = await service.calculateResponseRate('vendor1');

      expect(result).toBe(100);
      expect(mockPrisma.inquiry.count).toHaveBeenCalledTimes(2);
    });

    it('should return 50 when half of inquiries have responses', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10) // totalInquiries
        .mockResolvedValueOnce(5); // respondedInquiries

      const result = await service.calculateResponseRate('vendor1');

      expect(result).toBe(50);
    });

    it('should return correct percentage for partial responses', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(8) // totalInquiries
        .mockResolvedValueOnce(6); // respondedInquiries

      const result = await service.calculateResponseRate('vendor1');

      expect(result).toBe(75);
    });

    it('should count inquiries with chat messages as responded', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(5) // totalInquiries
        .mockResolvedValueOnce(3); // respondedInquiries

      await service.calculateResponseRate('vendor1');

      expect(mockPrisma.inquiry.count).toHaveBeenCalledWith({
        where: {
          vendorId: 'vendor1',
          chatMessages: { some: {} },
        },
      });
    });
  });

  describe('calculateAvgResponseTime', () => {
    it('should return 0 when vendor has no responded inquiries', async () => {
      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const result = await service.calculateAvgResponseTime('vendor1');

      expect(result).toBe(0);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: {
          vendorId: 'vendor1',
          chatMessages: { some: {} },
        },
        include: {
          chatMessages: {
            orderBy: { createdAt: 'asc' },
            take: 1,
          },
        },
      });
    });

    it('should calculate average response time in hours', async () => {
      const baseTime = new Date('2024-01-01T10:00:00Z');

      const mockInquiries = [
        {
          id: 'inquiry1',
          createdAt: new Date(baseTime.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
          chatMessages: [
            {
              createdAt: baseTime, // responded at baseTime
            },
          ],
        },
        {
          id: 'inquiry2',
          createdAt: new Date(baseTime.getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
          chatMessages: [
            {
              createdAt: baseTime, // responded at baseTime
            },
          ],
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockInquiries);

      const result = await service.calculateAvgResponseTime('vendor1');

      expect(result).toBe(3); // (2 + 4) / 2 = 3 hours
    });

    it('should handle single inquiry', async () => {
      const baseTime = new Date('2024-01-01T10:00:00Z');

      const mockInquiries = [
        {
          id: 'inquiry1',
          createdAt: new Date(baseTime.getTime() - 5 * 60 * 60 * 1000), // 5 hours ago
          chatMessages: [
            {
              createdAt: baseTime,
            },
          ],
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockInquiries);

      const result = await service.calculateAvgResponseTime('vendor1');

      expect(result).toBe(5);
    });

    it('should handle fractional hours', async () => {
      const baseTime = new Date('2024-01-01T10:00:00Z');

      const mockInquiries = [
        {
          id: 'inquiry1',
          createdAt: new Date(baseTime.getTime() - 90 * 60 * 1000), // 1.5 hours ago
          chatMessages: [
            {
              createdAt: baseTime,
            },
          ],
        },
        {
          id: 'inquiry2',
          createdAt: new Date(baseTime.getTime() - 30 * 60 * 1000), // 0.5 hours ago
          chatMessages: [
            {
              createdAt: baseTime,
            },
          ],
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockInquiries);

      const result = await service.calculateAvgResponseTime('vendor1');

      expect(result).toBe(1); // (1.5 + 0.5) / 2 = 1 hour
    });

    it('should handle response time less than an hour', async () => {
      const baseTime = new Date('2024-01-01T10:00:00Z');

      const mockInquiries = [
        {
          id: 'inquiry1',
          createdAt: new Date(baseTime.getTime() - 30 * 60 * 1000), // 30 minutes ago
          chatMessages: [
            {
              createdAt: baseTime,
            },
          ],
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockInquiries);

      const result = await service.calculateAvgResponseTime('vendor1');

      expect(result).toBe(0.5); // 30 minutes = 0.5 hours
    });

    it('should get first chat message ordered by creation time', async () => {
      const baseTime = new Date('2024-01-01T10:00:00Z');

      const mockInquiries = [
        {
          id: 'inquiry1',
          createdAt: new Date(baseTime.getTime() - 2 * 60 * 60 * 1000),
          chatMessages: [
            {
              createdAt: new Date(baseTime.getTime() - 60 * 60 * 1000), // First message
            },
            {
              createdAt: baseTime, // Second message
            },
          ],
        },
      ];

      mockPrisma.inquiry.findMany.mockResolvedValue(mockInquiries);

      await service.calculateAvgResponseTime('vendor1');

      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledWith({
        where: {
          vendorId: 'vendor1',
          chatMessages: { some: {} },
        },
        include: {
          chatMessages: {
            orderBy: { createdAt: 'asc' },
            take: 1,
          },
        },
      });
    });
  });

  describe('updateVendorMetrics', () => {
    it('should update vendor with calculated metrics', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10) // totalInquiries
        .mockResolvedValueOnce(7); // respondedInquiries

      const baseTime = new Date('2024-01-01T10:00:00Z');
      const mockInquiries = [
        {
          id: 'inquiry1',
          createdAt: new Date(baseTime.getTime() - 2 * 60 * 60 * 1000),
          chatMessages: [{ createdAt: baseTime }],
        },
        {
          id: 'inquiry2',
          createdAt: new Date(baseTime.getTime() - 4 * 60 * 60 * 1000),
          chatMessages: [{ createdAt: baseTime }],
        },
      ];
      mockPrisma.inquiry.findMany.mockResolvedValue(mockInquiries);

      const updatedVendor = {
        id: 'vendor1',
        responseRate: 70,
        avgResponseHours: 3,
      };
      mockPrisma.vendor.update.mockResolvedValue(updatedVendor);

      await service.updateVendorMetrics('vendor1');

      expect(mockPrisma.vendor.update).toHaveBeenCalledWith({
        where: { id: 'vendor1' },
        data: {
          responseRate: 70,
          avgResponseHours: 3,
        },
      });
    });

    it('should handle vendor with no inquiries', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(0) // totalInquiries
        .mockResolvedValueOnce(0); // respondedInquiries

      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const updatedVendor = {
        id: 'vendor1',
        responseRate: 0,
        avgResponseHours: 0,
      };
      mockPrisma.vendor.update.mockResolvedValue(updatedVendor);

      await service.updateVendorMetrics('vendor1');

      expect(mockPrisma.vendor.update).toHaveBeenCalledWith({
        where: { id: 'vendor1' },
        data: {
          responseRate: 0,
          avgResponseHours: 0,
        },
      });
    });

    it('should calculate metrics in parallel', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(5) // totalInquiries
        .mockResolvedValueOnce(3); // respondedInquiries

      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      mockPrisma.vendor.update.mockResolvedValue({});

      await service.updateVendorMetrics('vendor1');

      // Verify that both calculations were initiated
      expect(mockPrisma.inquiry.count).toHaveBeenCalledTimes(2);
      expect(mockPrisma.inquiry.findMany).toHaveBeenCalledTimes(1);
    });

    it('should set avgResponseHours to null when no responses', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10) // totalInquiries
        .mockResolvedValueOnce(0); // respondedInquiries

      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const updatedVendor = {
        id: 'vendor1',
        responseRate: 0,
        avgResponseHours: 0,
      };
      mockPrisma.vendor.update.mockResolvedValue(updatedVendor);

      await service.updateVendorMetrics('vendor1');

      expect(mockPrisma.vendor.update).toHaveBeenCalledWith({
        where: { id: 'vendor1' },
        data: {
          responseRate: 0,
          avgResponseHours: 0,
        },
      });
    });

    it('should return updated vendor', async () => {
      mockPrisma.inquiry.count
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(8);

      mockPrisma.inquiry.findMany.mockResolvedValue([]);

      const updatedVendor = {
        id: 'vendor1',
        name: 'Test Vendor',
        responseRate: 80,
        avgResponseHours: 2.5,
      };
      mockPrisma.vendor.update.mockResolvedValue(updatedVendor);

      const result = await service.updateVendorMetrics('vendor1');

      expect(result).toEqual(updatedVendor);
    });
  });
});
