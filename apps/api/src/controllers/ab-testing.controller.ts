import { Body, Controller, Get, Post, Req, Res, Param } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { ABTestingService } from '../services/ab-testing.service';
import { sendError } from '../http';

interface VariantRequest {
  experimentId: string;
}

interface ConversionRequest {
  experimentId: string;
  variant: string;
  metadata?: any;
}

@Controller('ab-testing')
export class ABTestingController {
  constructor(private abTestingService: ABTestingService) {}

  /**
   * Get the variant assigned to the current user for an experiment
   * GET /ab-testing/variant/:experimentId
   */
  @Get('variant/:experimentId')
  async getVariant(
    @Req() request: FastifyRequest,
    @Res() reply: FastifyReply,
    @Param('experimentId') experimentId: string
  ) {
    try {
      const viewer = await getViewerContext(request, '/api/ab-testing');

      if (!viewer.isAuthenticated || !viewer.user) {
        // For anonymous users, we can use session ID or generate a temporary ID
        // For now, we'll require authentication
        throw new Error('Authentication required');
      }

      const variant = await this.abTestingService.getVariant(viewer.user.id, experimentId);

      if (variant === null) {
        return reply.send({
          experimentId,
          variant: null,
          message: 'Experiment not found or not active',
        });
      }

      return reply.send({
        experimentId,
        variant,
        userId: viewer.user.id,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : 400;
      return sendError(reply, request, status, message, '/api/ab-testing');
    }
  }

  /**
   * Track a conversion event for an experiment
   * POST /ab-testing/conversion
   */
  @Post('conversion')
  async trackConversion(
    @Req() request: FastifyRequest,
    @Res() reply: FastifyReply,
    @Body() body: ConversionRequest
  ) {
    try {
      const viewer = await getViewerContext(request, '/api/ab-testing');

      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }

      const { experimentId, variant, metadata } = body;

      if (!experimentId || !variant) {
        throw new Error('experimentId and variant are required');
      }

      await this.abTestingService.trackConversion(
        experimentId,
        variant,
        viewer.user.id,
        metadata
      );

      return reply.send({
        success: true,
        message: 'Conversion tracked successfully',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 :
                    message.includes('not found') ? 404 : 400;
      return sendError(reply, request, status, message, '/api/ab-testing');
    }
  }

  /**
   * Get all active experiments
   * GET /ab-testing/experiments
   */
  @Get('experiments')
  async getActiveExperiments(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const experiments = this.abTestingService.getActiveExperiments();

      return reply.send({
        experiments: experiments.map(exp => ({
          id: exp.id,
          name: exp.name,
          variants: exp.variants,
          isActive: exp.isActive,
          startDate: exp.startDate,
          endDate: exp.endDate,
        })),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/api/ab-testing');
    }
  }

  /**
   * Get statistics for a specific experiment
   * GET /ab-testing/stats/:experimentId
   */
  @Get('stats/:experimentId')
  async getExperimentStats(
    @Req() request: FastifyRequest,
    @Res() reply: FastifyReply,
    @Param('experimentId') experimentId: string
  ) {
    try {
      const viewer = await getViewerContext(request, '/api/ab-testing');

      // Only admins should be able to view stats
      if (!viewer.isAuthenticated || !viewer.user || viewer.role !== 'ADMIN') {
        throw new Error('Admin access required');
      }

      const stats = await this.abTestingService.getExperimentStats(experimentId);
      const experiment = this.abTestingService.getExperiment(experimentId);

      if (!experiment) {
        throw new Error('Experiment not found');
      }

      return reply.send({
        experiment: {
          id: experiment.id,
          name: experiment.name,
        },
        stats,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Admin access required' ? 403 :
                    message === 'Experiment not found' ? 404 : 400;
      return sendError(reply, request, status, message, '/api/ab-testing');
    }
  }
}
