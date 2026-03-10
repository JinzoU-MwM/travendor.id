import { Body, Controller, Get, Param, Post, Query, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getFeaturedVendors, getPublishedVendorBySlug, getPublicVendorIds, getRelatedPublishedVendors, listPublishedVendors } from '../lib/catalog';
import { listPublicCategories } from '../lib/categories';
import { getPublicContentEntry } from '../lib/content';
import { getViewerContext } from '../lib/auth';

@Controller()
export class PublicController {
  @Get('health')
  async health() {
    const { env } = await import('../lib/env');
    const { prisma } = await import('../lib/prisma');
    let database = 'disabled';
    if (prisma) {
      try {
        await prisma.$queryRaw`SELECT 1`;
        database = 'up';
      } catch {
        database = 'down';
      }
    }
    return {
      ok: database !== 'down',
      timestamp: new Date().toISOString(),
      database,
      workos: env.workosEnabled ? 'configured' : 'disabled',
      sentry: env.sentryEnabled ? 'configured' : 'disabled',
      queue: env.databaseEnabled ? 'available' : 'disabled',
    };
  }

  @Get('vendors')
  async listVendors(@Query() query: Record<string, string | undefined>) {
    return listPublishedVendors({
      q: query.q,
      category: query.category,
      city: query.city,
      verified: query.verified === 'true',
      page: query.page ? Number(query.page) : undefined,
      pageSize: query.pageSize ? Number(query.pageSize) : undefined,
      priceMax: query.priceMax ? Number(query.priceMax) : undefined,
      ratingMin: query.ratingMin ? Number(query.ratingMin) : undefined,
    });
  }

  @Get('vendors/:slug')
  async getVendor(@Param('slug') slug: string) {
    const vendor = await getPublishedVendorBySlug(slug);
    if (!vendor) {
      return { vendor: null, related: [] };
    }
    const related = await getRelatedPublishedVendors(slug, vendor.categorySlug);
    return { vendor, related };
  }

  @Get('categories')
  async categories() {
    return { items: await listPublicCategories() };
  }

  @Get('content/:key')
  async content(@Param('key') key: string) {
    return getPublicContentEntry(key, { title: key, summary: undefined });
  }

  @Get('featured-vendors')
  async featured(@Query('limit') limit?: string) {
    return { items: await getFeaturedVendors(limit ? Number(limit) : 3) };
  }

  @Get('vendor-ids')
  async vendorIds() {
    return { items: await getPublicVendorIds() };
  }

  @Get('viewer')
  async viewer(@Req() request: FastifyRequest, @Query('returnTo') returnTo?: string) {
    return getViewerContext(request, returnTo ?? '/dashboard');
  }
}
