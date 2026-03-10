import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { createBuyerReview, listBuyerReviews } from '../lib/reviews';
import { prefersJson, sendError } from '../http';

@Controller('reviews')
export class ReviewsController {
  @Get()
  async list(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer/reviews');
      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }
      return reply.send(await listBuyerReviews(viewer));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Database is not configured' ? 503 : message === 'Forbidden' ? 403 : 400;
      return sendError(reply, request, status, message, '/buyer/reviews');
    }
  }

  @Post()
  async create(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/buyer/reviews');
      const review = await createBuyerReview(viewer, body);
      if (prefersJson(request)) {
        return reply.status(201).send(review);
      }
      return reply.redirect('/buyer/reviews?review=submitted');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status =
        message === 'Authentication required'
          ? 401
          : message === 'Database is not configured'
            ? 503
            : message === 'Review already submitted'
              ? 409
              : message === 'Review eligibility not found' || message === 'Forbidden'
                ? 403
                : 400;
      return sendError(reply, request, status, message, '/buyer/reviews');
    }
  }
}
