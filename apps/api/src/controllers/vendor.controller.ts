import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext } from '../lib/auth';
import { updateVendorOwnedRecord } from '../lib/workspaces';
import { prefersJson, sendError } from '../http';

@Controller('vendor')
export class VendorController {
  @Post('profile')
  async updateProfile(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Body() body: Record<string, unknown>) {
    try {
      const viewer = await getViewerContext(request, '/vendor/profile');
      const result = await updateVendorOwnedRecord(viewer, body);
      if (prefersJson(request)) {
        return reply.send(result);
      }
      return reply.redirect(`/vendor/profile?updated=${result.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      const status = message === 'Forbidden' ? 403 : message === 'Vendor profile not found' ? 404 : 400;
      return sendError(reply, request, status, message, '/vendor/profile');
    }
  }
}
