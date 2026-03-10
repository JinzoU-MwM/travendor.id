import { Controller, Get, Post, Query, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getViewerContext, handleCallback, handleLogin, performSignOut } from '../lib/auth';

@Controller('auth')
export class AuthController {
  @Get('session')
  async session(@Req() request: FastifyRequest, @Query('returnTo') returnTo?: string) {
    return getViewerContext(request, returnTo ?? '/dashboard');
  }

  @Get('login')
  async login(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Query('returnTo') returnTo?: string) {
    return handleLogin(request, reply, returnTo ?? '/dashboard');
  }

  @Get('callback')
  async callback(@Req() request: FastifyRequest, @Res() reply: FastifyReply) {
    return handleCallback(request, reply);
  }

  @Post('logout')
  async logout(@Req() request: FastifyRequest, @Res() reply: FastifyReply, @Query('returnTo') returnTo?: string) {
    return performSignOut(request, reply, returnTo ?? '/sign-in');
  }
}
