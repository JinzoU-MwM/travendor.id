import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { listFavoriteVendors, mutateFavorite } from '../lib/favorites';
import { prefersJson, sendError } from '../http';

@Controller('favorites')
export class FavoritesController {
  @Get()
  async list(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer/favorites');
      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }
      return reply.send({ items: await listFavoriteVendors(viewer) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Forbidden' ? 403 : message === 'Vendor not found' ? 404 : 400;
      return sendError(reply, request, status, message, '/buyer/favorites');
    }
  }

  @Post()
  async mutate(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/buyer/favorites');
      const result = await mutateFavorite(viewer, body);
      if (prefersJson(request)) {
        return reply.status(200).send(result);
      }
      const referer = request.headers.referer ?? '/buyer/favorites';
      return reply.redirect(referer);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Forbidden' ? 403 : message === 'Vendor not found' ? 404 : 400;
      return sendError(reply, request, status, message, '/buyer/favorites');
    }
  }
}
