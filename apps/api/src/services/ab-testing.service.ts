import { Injectable } from '@nestjs/common';
import { prisma } from '../lib/prisma';
import * as crypto from 'crypto';

interface Variant {
  id: string;
  name: string;
  allocation: number; // 0-1 representing percentage
}

interface Experiment {
  id: string;
  name: string;
  variants: Variant[];
  isActive: boolean;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class ABTestingService {
  // Define experiments configuration
  private experiments: Map<string, Experiment> = new Map([
    [
      'inquiry-form-2024-04',
      {
        id: 'inquiry-form-2024-04',
        name: 'Quick Modal vs Full Page',
        variants: [
          { id: 'modal', name: 'Quick Modal', allocation: 0.5 },
          { id: 'full-page', name: 'Full Page', allocation: 0.5 },
        ],
        isActive: true,
        startDate: new Date('2024-04-01'),
      },
    ],
  ]);

  /**
   * Get the variant assigned to a user for a specific experiment
   * Uses consistent hashing to ensure the same user always gets the same variant
   */
  async getVariant(userId: string, experimentId: string): Promise<string | null> {
    const experiment = this.experiments.get(experimentId);

    // Check if experiment exists and is active
    if (!experiment || !experiment.isActive) {
      return null;
    }

    // Check if experiment is within date range
    if (experiment.startDate && new Date() < experiment.startDate) {
      return null;
    }
    if (experiment.endDate && new Date() > experiment.endDate) {
      return null;
    }

    // Generate consistent hash for user-experiment pair
    const hash = this.generateHash(userId, experimentId);
    const bucket = hash % 100; // 0-99

    // Determine variant based on traffic allocation
    let cumulativeAllocation = 0;
    for (const variant of experiment.variants) {
      cumulativeAllocation += variant.allocation * 100;
      if (bucket < cumulativeAllocation) {
        return variant.id;
      }
    }

    // Fallback to first variant if something goes wrong
    return experiment.variants[0].id;
  }

  /**
   * Track a conversion event for a specific experiment and variant
   */
  async trackConversion(experimentId: string, variant: string, userId: string, metadata?: any): Promise<void> {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      throw new Error(`Experiment ${experimentId} not found`);
    }

    // Validate variant exists in experiment
    const variantExists = experiment.variants.some(v => v.id === variant);
    if (!variantExists) {
      throw new Error(`Variant ${variant} not found in experiment ${experimentId}`);
    }

    // Store conversion in UserInteraction table
    await prisma!.userInteraction.create({
      data: {
        userId,
        type: 'ab_test_conversion',
        targetType: 'experiment',
        targetId: experimentId,
        metadata: {
          variant,
          experimentName: experiment.name,
          timestamp: new Date().toISOString(),
          ...metadata,
        },
      },
    });
  }

  /**
   * Get experiment details
   */
  getExperiment(experimentId: string): Experiment | null {
    return this.experiments.get(experimentId) || null;
  }

  /**
   * Get all active experiments
   */
  getActiveExperiments(): Experiment[] {
    return Array.from(this.experiments.values()).filter(exp => exp.isActive);
  }

  /**
   * Get conversion data for an experiment
   */
  async getExperimentStats(experimentId: string): Promise<{
    totalConversions: number;
    conversionsByVariant: Record<string, number>;
  }> {
    const interactions = await prisma!.userInteraction.findMany({
      where: {
        type: 'ab_test_conversion',
        targetType: 'experiment',
        targetId: experimentId,
      },
    });

    const conversionsByVariant: Record<string, number> = {};
    for (const interaction of interactions) {
      const variant = (interaction.metadata as any)?.variant;
      if (variant && typeof variant === 'string') {
        conversionsByVariant[variant] = (conversionsByVariant[variant] || 0) + 1;
      }
    }

    return {
      totalConversions: interactions.length,
      conversionsByVariant,
    };
  }

  /**
   * Generate a consistent hash for user-experiment pair
   * Uses MD5 hash of userId + experimentId + secret salt
   */
  private generateHash(userId: string, experimentId: string): number {
    const salt = 'travendor-ab-testing-salt-2024';
    const data = `${userId}-${experimentId}-${salt}`;
    const hash = crypto.createHash('md5').update(data).digest('hex');
    // Take first 8 characters and convert to number
    return parseInt(hash.substring(0, 8), 16) % 100;
  }

  /**
   * Add a new experiment (for admin use)
   */
  addExperiment(experiment: Experiment): void {
    this.experiments.set(experiment.id, experiment);
  }

  /**
   * Update an existing experiment (for admin use)
   */
  updateExperiment(experimentId: string, updates: Partial<Experiment>): boolean {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      return false;
    }

    this.experiments.set(experimentId, { ...experiment, ...updates });
    return true;
  }

  /**
   * Deactivate an experiment (for admin use)
   */
  deactivateExperiment(experimentId: string): boolean {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      return false;
    }

    experiment.isActive = false;
    return true;
  }
}
