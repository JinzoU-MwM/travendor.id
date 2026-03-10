import { Body, Controller, Get, Param, Patch, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { createCategory, listAdminCategories, updateCategory } from '../lib/categories';
import { createContentEntry, updateContentEntry } from '../lib/content';
import { moderateReview } from '../lib/admin';
import { approveVerification, rejectVerification } from '../lib/inquiries';
import { prefersJson, sendError } from '../http';

@Controller('admin')
export class AdminController {
  @Get('categories')
  async categories(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/admin/categories');
      if (!viewer.isAuthenticated || viewer.role !== 'ADMIN') {
        throw new Error('Forbidden');
      }
      return reply.send({ items: await listAdminCategories() });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/categories');
    }
  }

  @Post('categories')
  async createCategory(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/categories');
      const result = await createCategory(viewer, body);
      if (prefersJson(request)) {
        return reply.status(201).send(result);
      }
      return reply.redirect('/admin/categories?category=created');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/categories');
    }
  }

  @Post('categories/:id')
  @Patch('categories/:id')
  async updateCategory(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/categories');
      const result = await updateCategory(viewer, id, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect('/admin/categories?category=updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/categories');
    }
  }

  @Post('content')
  async createContent(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/content');
      const result = await createContentEntry(viewer, body);
      if (prefersJson(request)) {
        return reply.status(201).send(result);
      }
      return reply.redirect('/admin/content?content=created');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/content');
    }
  }

  @Post('content/:id')
  @Patch('content/:id')
  async updateContent(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/content');
      const result = await updateContentEntry(viewer, id, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect('/admin/content?content=updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/content');
    }
  }

  @Post('reviews/:id/moderate')
  async moderate(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/reviews');
      const result = await moderateReview(viewer, id, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect('/admin/reviews?review=moderated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/reviews');
    }
  }

  @Post('verifications/:id/approve')
  async approve(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/verifications');
      const result = await approveVerification(viewer, id, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect('/admin/verifications?verification=approved');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/verifications');
    }
  }

  @Post('verifications/:id/reject')
  async reject(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/admin/verifications');
      const result = await rejectVerification(viewer, id, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect('/admin/verifications?verification=rejected');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, message === 'Forbidden' ? 403 : 400, message, '/admin/verifications');
    }
  }
}
