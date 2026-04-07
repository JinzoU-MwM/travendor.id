import { Test, TestingModule } from '@nestjs/testing';
import { ABTestingService } from '../../services/ab-testing.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    userInteraction: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

describe('ABTestingService', () => {
  let service: ABTestingService;
  let mockPrisma: any;

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [ABTestingService],
    }).compile();

    service = module.get<ABTestingService>(ABTestingService);
  });

  describe('getVariant', () => {
    it('should return a variant for a valid user and experiment', async () => {
      const userId = 'user123';
      const experimentId = 'inquiry-form-2024-04';

      const variant = await service.getVariant(userId, experimentId);

      expect(variant).toBeDefined();
      expect(['modal', 'full-page']).toContain(variant);
    });

    it('should return the same variant for the same user and experiment', async () => {
      const userId = 'user123';
      const experimentId = 'inquiry-form-2024-04';

      const variant1 = await service.getVariant(userId, experimentId);
      const variant2 = await service.getVariant(userId, experimentId);

      expect(variant1).toBe(variant2);
    });

    it('should return different variants for different users with high probability', async () => {
      const experimentId = 'inquiry-form-2024-04';
      const variants = new Set();

      // Test with 50 different users
      for (let i = 0; i < 50; i++) {
        const variant = await service.getVariant(`user${i}`, experimentId);
        variants.add(variant);
      }

      // With 50 users and 50/50 split, we should see both variants
      expect(variants.size).toBeGreaterThan(1);
      expect(variants.has('modal')).toBe(true);
      expect(variants.has('full-page')).toBe(true);
    });

    it('should return null for non-existent experiment', async () => {
      const userId = 'user123';
      const experimentId = 'non-existent-experiment';

      const variant = await service.getVariant(userId, experimentId);

      expect(variant).toBeNull();
    });

    it('should return null for inactive experiment', async () => {
      const userId = 'user123';

      // Add an inactive experiment
      service.addExperiment({
        id: 'inactive-test',
        name: 'Inactive Experiment',
        variants: [
          { id: 'a', name: 'Variant A', allocation: 0.5 },
          { id: 'b', name: 'Variant B', allocation: 0.5 },
        ],
        isActive: false,
      });

      const variant = await service.getVariant(userId, 'inactive-test');

      expect(variant).toBeNull();
    });

    it('should return null for experiment that has not started', async () => {
      const userId = 'user123';
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      service.addExperiment({
        id: 'future-experiment',
        name: 'Future Experiment',
        variants: [
          { id: 'a', name: 'Variant A', allocation: 1.0 },
        ],
        isActive: true,
        startDate: futureDate,
      });

      const variant = await service.getVariant(userId, 'future-experiment');

      expect(variant).toBeNull();
    });

    it('should return null for experiment that has ended', async () => {
      const userId = 'user123';
      const pastDate = new Date();
      pastDate.setFullYear(pastDate.getFullYear() - 1);

      service.addExperiment({
        id: 'past-experiment',
        name: 'Past Experiment',
        variants: [
          { id: 'a', name: 'Variant A', allocation: 1.0 },
        ],
        isActive: true,
        endDate: pastDate,
      });

      const variant = await service.getVariant(userId, 'past-experiment');

      expect(variant).toBeNull();
    });

    it('should distribute variants according to allocation percentages', async () => {
      const experimentId = 'inquiry-form-2024-04';
      const variantCounts = { modal: 0, 'full-page': 0 };

      // Test with 1000 users for statistical significance
      for (let i = 0; i < 1000; i++) {
        const variant = await service.getVariant(`user${i}`, experimentId);
        if (variant) {
          variantCounts[variant as keyof typeof variantCounts]++;
        }
      }

      // With 50/50 split and 1000 users, each variant should get roughly 400-600 assignments
      expect(variantCounts.modal).toBeGreaterThan(400);
      expect(variantCounts.modal).toBeLessThan(600);
      expect(variantCounts['full-page']).toBeGreaterThan(400);
      expect(variantCounts['full-page']).toBeLessThan(600);
    });
  });

  describe('trackConversion', () => {
    it('should successfully track a conversion', async () => {
      mockPrisma.userInteraction.create.mockResolvedValue({
        id: 'interaction123',
        userId: 'user123',
        type: 'ab_test_conversion',
        targetType: 'experiment',
        targetId: 'inquiry-form-2024-04',
      });

      await expect(
        service.trackConversion('inquiry-form-2024-04', 'modal', 'user123')
      ).resolves.not.toThrow();

      expect(mockPrisma.userInteraction.create).toHaveBeenCalledWith({
        data: {
          userId: 'user123',
          type: 'ab_test_conversion',
          targetType: 'experiment',
          targetId: 'inquiry-form-2024-04',
          metadata: expect.objectContaining({
            variant: 'modal',
            experimentName: 'Quick Modal vs Full Page',
            timestamp: expect.any(String),
          }),
        },
      });
    });

    it('should track conversion with custom metadata', async () => {
      mockPrisma.userInteraction.create.mockResolvedValue({
        id: 'interaction123',
      });

      const customMetadata = { conversionType: 'inquiry_submitted', value: 100 };

      await service.trackConversion(
        'inquiry-form-2024-04',
        'modal',
        'user123',
        customMetadata
      );

      expect(mockPrisma.userInteraction.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          metadata: expect.objectContaining({
            variant: 'modal',
            conversionType: 'inquiry_submitted',
            value: 100,
          }),
        }),
      });
    });

    it('should throw error for non-existent experiment', async () => {
      await expect(
        service.trackConversion('non-existent', 'modal', 'user123')
      ).rejects.toThrow('Experiment non-existent not found');
    });

    it('should throw error for invalid variant', async () => {
      await expect(
        service.trackConversion('inquiry-form-2024-04', 'invalid-variant', 'user123')
      ).rejects.toThrow('Variant invalid-variant not found in experiment inquiry-form-2024-04');
    });
  });

  describe('getExperiment', () => {
    it('should return experiment details for valid experiment', () => {
      const experiment = service.getExperiment('inquiry-form-2024-04');

      expect(experiment).toBeDefined();
      expect(experiment?.id).toBe('inquiry-form-2024-04');
      expect(experiment?.name).toBe('Quick Modal vs Full Page');
      expect(experiment?.variants).toHaveLength(2);
      expect(experiment?.isActive).toBe(true);
    });

    it('should return null for non-existent experiment', () => {
      const experiment = service.getExperiment('non-existent');
      expect(experiment).toBeNull();
    });
  });

  describe('getActiveExperiments', () => {
    it('should return all active experiments', () => {
      const activeExperiments = service.getActiveExperiments();

      expect(activeExperiments).toBeDefined();
      expect(activeExperiments.length).toBeGreaterThan(0);
      expect(activeExperiments.every(exp => exp.isActive)).toBe(true);
    });

    it('should not return inactive experiments', () => {
      service.addExperiment({
        id: 'inactive-exp',
        name: 'Inactive',
        variants: [{ id: 'a', name: 'A', allocation: 1.0 }],
        isActive: false,
      });

      const activeExperiments = service.getActiveExperiments();

      expect(activeExperiments.find(exp => exp.id === 'inactive-exp')).toBeUndefined();
    });
  });

  describe('getExperimentStats', () => {
    it('should return conversion statistics', async () => {
      const mockInteractions = [
        {
          id: '1',
          metadata: { variant: 'modal', experimentName: 'Quick Modal vs Full Page' },
        },
        {
          id: '2',
          metadata: { variant: 'full-page', experimentName: 'Quick Modal vs Full Page' },
        },
        {
          id: '3',
          metadata: { variant: 'modal', experimentName: 'Quick Modal vs Full Page' },
        },
      ];

      mockPrisma.userInteraction.findMany.mockResolvedValue(mockInteractions);

      const stats = await service.getExperimentStats('inquiry-form-2024-04');

      expect(stats).toBeDefined();
      expect(stats.totalConversions).toBe(3);
      expect(stats.conversionsByVariant).toEqual({
        modal: 2,
        'full-page': 1,
      });

      expect(mockPrisma.userInteraction.findMany).toHaveBeenCalledWith({
        where: {
          type: 'ab_test_conversion',
          targetType: 'experiment',
          targetId: 'inquiry-form-2024-04',
        },
      });
    });

    it('should return empty stats for experiment with no conversions', async () => {
      mockPrisma.userInteraction.findMany.mockResolvedValue([]);

      const stats = await service.getExperimentStats('inquiry-form-2024-04');

      expect(stats.totalConversions).toBe(0);
      expect(stats.conversionsByVariant).toEqual({});
    });
  });

  describe('addExperiment', () => {
    it('should add a new experiment', () => {
      const newExperiment = {
        id: 'test-experiment',
        name: 'Test Experiment',
        variants: [
          { id: 'a', name: 'Variant A', allocation: 0.3 },
          { id: 'b', name: 'Variant B', allocation: 0.7 },
        ],
        isActive: true,
      };

      service.addExperiment(newExperiment);

      const retrieved = service.getExperiment('test-experiment');
      expect(retrieved).toEqual(newExperiment);
    });

    it('should assign variants based on custom allocation', async () => {
      const experimentId = 'uneven-split-test';
      service.addExperiment({
        id: experimentId,
        name: 'Uneven Split Test',
        variants: [
          { id: 'a', name: 'Variant A', allocation: 0.3 },
          { id: 'b', name: 'Variant B', allocation: 0.7 },
        ],
        isActive: true,
      });

      const variantCounts = { a: 0, b: 0 };

      for (let i = 0; i < 1000; i++) {
        const variant = await service.getVariant(`user${i}`, experimentId);
        if (variant) {
          variantCounts[variant as keyof typeof variantCounts]++;
        }
      }

      // Variant A should get roughly 30% (around 300)
      // Variant B should get roughly 70% (around 700)
      expect(variantCounts.a).toBeGreaterThan(200);
      expect(variantCounts.a).toBeLessThan(400);
      expect(variantCounts.b).toBeGreaterThan(600);
      expect(variantCounts.b).toBeLessThan(800);
    });
  });

  describe('updateExperiment', () => {
    it('should update an existing experiment', () => {
      const updates = {
        name: 'Updated Experiment Name',
        isActive: false,
      };

      const result = service.updateExperiment('inquiry-form-2024-04', updates);

      expect(result).toBe(true);

      const experiment = service.getExperiment('inquiry-form-2024-04');
      expect(experiment?.name).toBe('Updated Experiment Name');
      expect(experiment?.isActive).toBe(false);
    });

    it('should return false for non-existent experiment', () => {
      const result = service.updateExperiment('non-existent', { name: 'New Name' });
      expect(result).toBe(false);
    });
  });

  describe('deactivateExperiment', () => {
    it('should deactivate an active experiment', () => {
      const result = service.deactivateExperiment('inquiry-form-2024-04');

      expect(result).toBe(true);

      const experiment = service.getExperiment('inquiry-form-2024-04');
      expect(experiment?.isActive).toBe(false);
    });

    it('should return false for non-existent experiment', () => {
      const result = service.deactivateExperiment('non-existent');
      expect(result).toBe(false);
    });

    it('should return null variant for deactivated experiment', async () => {
      service.deactivateExperiment('inquiry-form-2024-04');

      const variant = await service.getVariant('user123', 'inquiry-form-2024-04');
      expect(variant).toBeNull();
    });
  });

  describe('edge cases', () => {
    it('should handle users with special characters in ID', async () => {
      const specialUserIds = [
        'user-with-dashes',
        'user_with_underscores',
        'user.with.dots',
        'user@with+special=chars',
      ];

      for (const userId of specialUserIds) {
        const variant = await service.getVariant(userId, 'inquiry-form-2024-04');
        expect(['modal', 'full-page']).toContain(variant);
      }
    });

    it('should handle very long user IDs', async () => {
      const longUserId = 'a'.repeat(1000);

      const variant = await service.getVariant(longUserId, 'inquiry-form-2024-04');
      expect(['modal', 'full-page']).toContain(variant);
    });

    it('should handle experiment with single variant', async () => {
      service.addExperiment({
        id: 'single-variant-test',
        name: 'Single Variant',
        variants: [{ id: 'only', name: 'Only Variant', allocation: 1.0 }],
        isActive: true,
      });

      for (let i = 0; i < 100; i++) {
        const variant = await service.getVariant(`user${i}`, 'single-variant-test');
        expect(variant).toBe('only');
      }
    });

    it('should handle experiment with multiple variants', async () => {
      service.addExperiment({
        id: 'multi-variant-test',
        name: 'Multi Variant',
        variants: [
          { id: 'a', name: 'A', allocation: 0.25 },
          { id: 'b', name: 'B', allocation: 0.25 },
          { id: 'c', name: 'C', allocation: 0.25 },
          { id: 'd', name: 'D', allocation: 0.25 },
        ],
        isActive: true,
      });

      const variants = new Set();

      for (let i = 0; i < 500; i++) {
        const variant = await service.getVariant(`user${i}`, 'multi-variant-test');
        if (variant) {
          variants.add(variant);
        }
      }

      // Should see all 4 variants
      expect(variants.size).toBe(4);
      expect(variants.has('a')).toBe(true);
      expect(variants.has('b')).toBe(true);
      expect(variants.has('c')).toBe(true);
      expect(variants.has('d')).toBe(true);
    });
  });
});
