import { Body, Controller, Get, Post, Req, Res, Param } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { RecommendationService } from '../services/recommendation.service';
import { sendError } from '../http';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private recommendationService: RecommendationService) {}

  @Get()
  async list(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer/recommendations');
      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }
      const recommendations = await this.recommendationService.getRecommendations(viewer.user.id);
      return reply.send({ items: recommendations });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Forbidden' ? 403 : 400;
      return sendError(reply, request, status, message, '/buyer/recommendations');
    }
  }

  @Post(':id/click')
  async trackClick(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string) {
    try {
      const viewer = await getViewerContext(request, '/buyer/recommendations');
      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }
      const recommendation = await this.recommendationService.trackClick(id);
      return reply.send(recommendation);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Recommendation not found' ? 404 : 400;
      return sendError(reply, request, status, message, '/buyer/recommendations');
    }
  }
}
