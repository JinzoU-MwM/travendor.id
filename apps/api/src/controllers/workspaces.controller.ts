import { Controller, Get, Param, Query, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import {
  findInquiryForVendor,
  getAdminWorkspaceOverview,
  getBuyerStats,
  getBuyerWorkspaceOverview,
  getVendorWorkspaceOverview,
  getWorkspaceInquiryThread,
  listAuditFeed,
  listContentEntries,
  listRoleScopedInquiries,
  listVerificationQueue,
} from '../lib/workspaces';
import { sendError } from '../http';

@Controller('workspaces')
export class WorkspacesController {
  @Get('buyer')
  async buyer(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer');
      return reply.send(await getBuyerWorkspaceOverview(viewer));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/buyer');
    }
  }

  @Get('buyer/stats')
  async buyerStats(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/buyer');
      return reply.send(await getBuyerStats(viewer));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/buyer');
    }
  }

  @Get('vendor')
  async vendor(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/vendor');
      return reply.send(await getVendorWorkspaceOverview(viewer));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/vendor');
    }
  }

  @Get('admin')
  async admin(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/admin');
      return reply.send(await getAdminWorkspaceOverview(viewer));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/admin');
    }
  }

  @Get('inquiries')
  async inquiries(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Query('returnTo') returnTo?: string) {
    try {
      const viewer = await getViewerContext(request, returnTo ?? '/buyer/inquiries');
      return reply.send({ items: await listRoleScopedInquiries(viewer) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, returnTo ?? '/buyer/inquiries');
    }
  }

  @Get('inquiries/:id')
  async inquiry(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Param('id') id: string, @Query('returnTo') returnTo?: string) {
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

  @Get('find-inquiry')
  async findVendorInquiry(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Query('vendorId') vendorId?: string) {
    try {
      const viewer = await getViewerContext(request, '/vendors');
      if (!vendorId) {
        return reply.send(null);
      }
      return reply.send(await findInquiryForVendor(viewer, vendorId));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/vendors');
    }
  }

  @Get('admin/verifications')
  async adminVerifications(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/admin/verifications');
      return reply.send({ items: await listVerificationQueue(viewer) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/admin/verifications');
    }
  }

  @Get('admin/audit')
  async adminAudit(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/admin/audit');
      return reply.send({ items: await listAuditFeed(viewer) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/admin/audit');
    }
  }

  @Get('admin/content')
  async adminContent(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    try {
      const viewer = await getViewerContext(request, '/admin/content');
      return reply.send({ items: await listContentEntries(viewer) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      return sendError(reply, request, 400, message, '/admin/content');
    }
  }
}
