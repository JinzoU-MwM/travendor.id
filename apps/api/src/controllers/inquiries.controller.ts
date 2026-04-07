import { Body, Controller, Get, Param, Post, Query, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { appendInquiryMessage, createInquiry, requestWhatsAppHandoff } from '../lib/inquiries';
import { getInquiryPathForRole, getWorkspaceInquiryThread, listRoleScopedInquiries } from '../lib/workspaces';
import { prefersJson, sendError } from '../http';
import { DraftInquiryService } from '../services/draft-inquiry.service';

@Controller('inquiries')
export class InquiriesController {
  constructor(private draftInquiryService: DraftInquiryService) {}
  @Get()
  async list(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer/inquiries');
      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }
      return reply.send({ items: await listRoleScopedInquiries(viewer) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : 400;
      return sendError(reply, request, status, message, '/buyer/inquiries');
    }
  }

  @Post()
  async create(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/vendors');
      const inquiry = await createInquiry(viewer, body);
      const destination = getInquiryPathForRole(viewer.role, inquiry.id);
      if (prefersJson(request)) {
        return reply.status(201).send({ inquiryId: inquiry.id, destination });
      }
      return reply.redirect(destination);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status =
        message === 'Authentication required'
          ? 401
          : message === 'Database is not configured'
            ? 503
            : message.includes('rate limit')
              ? 429
              : message === 'Vendor not found'
                ? 404
                : message === 'Only buyers and admins can create inquiries' || message === 'Forbidden'
                  ? 403
                  : 400;
      return sendError(reply, request, status, message, '/vendors');
    }
  }

  @Get(':id')
  async detail(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Query('returnTo') returnTo?: string) {
    try {
      const viewer = await getViewerContext(request, returnTo ?? `/buyer/inquiries/${id}`);
      const inquiry = await getWorkspaceInquiryThread(viewer, id);
      if (!inquiry) {
        return reply.status(404).send({ code: 'not_found', message: 'Inquiry not found' });
      }
      return reply.send(inquiry);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, returnTo ?? '/buyer/inquiries');
    }
  }

  @Post(':id/messages')
  async message(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, `/buyer/inquiries/${id}`);
      const result = await appendInquiryMessage(viewer, id, body);
      const destination = getInquiryPathForRole(viewer.role, id);
      if (prefersJson(request)) {
        return reply.send({ messageId: result.id, destination });
      }
      return reply.redirect(destination);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Forbidden' ? 403 : message === 'Inquiry not found' ? 404 : 400;
      return sendError(reply, request, status, message, `/buyer/inquiries/${id}`);
    }
  }

  @Post(':id/handoffs/whatsapp')
  async handoff(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, `/buyer/inquiries/${id}`);
      const result = await requestWhatsAppHandoff(viewer, id, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect(result.url);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Forbidden' ? 403 : message === 'Inquiry not found' ? 404 : 400;
      return sendError(reply, request, status, message, `/buyer/inquiries/${id}`);
    }
  }

  @Post('draft')
  async saveDraft(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/buyer/inquiries');
      if (!viewer.isAuthenticated || !viewer.user || !viewer.organization) {
        throw new Error('Authentication required');
      }

      const draftData = {
        buyerOrganizationId: viewer.organization.id,
        vendorId: body.vendorId as string,
        requesterId: viewer.user.id,
        subject: body.subject as string,
        requirements: body.requirements as string,
        draftMetadata: body.draftMetadata as any,
      };

      const draft = await this.draftInquiryService.saveDraft(draftData);

      if (prefersJson(request)) {
        return reply.send(draft);
      }
      return reply.redirect('/buyer/inquiries');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Database not available' ? 503 : 400;
      return sendError(reply, request, status, message, '/buyer/inquiries');
    }
  }

  @Get('drafts')
  async getUserDrafts(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer/inquiries');
      if (!viewer.isAuthenticated || !viewer.user) {
        throw new Error('Authentication required');
      }

      const drafts = await this.draftInquiryService.getUserDrafts(viewer.user.id);

      return reply.send({ items: drafts });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Authentication required' ? 401 : message === 'Database not available' ? 503 : 400;
      return sendError(reply, request, status, message, '/buyer/inquiries');
    }
  }

  @Post(':id/publish')
  async publishDraft(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string) {
    try {
      const viewer = await getViewerContext(request, `/buyer/inquiries/${id}`);
      if (!viewer.isAuthenticated) {
        throw new Error('Authentication required');
      }

      const inquiry = await this.draftInquiryService.publishDraft(id);
      const destination = getInquiryPathForRole(viewer.role, inquiry.id);

      if (prefersJson(request)) {
        return reply.send({ inquiryId: inquiry.id, destination });
      }
      return reply.redirect(destination);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status =
        message === 'Authentication required'
          ? 401
          : message === 'Draft not found'
            ? 404
            : message === 'Database not available'
              ? 503
              : 400;
      return sendError(reply, request, status, message, `/buyer/inquiries/${id}`);
    }
  }
}
