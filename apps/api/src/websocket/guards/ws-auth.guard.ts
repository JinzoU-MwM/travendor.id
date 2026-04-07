import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { env } from '../../lib/env';
import { prisma } from '../../lib/prisma';

const DEV_SESSION_KIND = 'travendor-dev';

type DevSessionPayload = {
  kind: typeof DEV_SESSION_KIND;
  userId: string;
  organizationId?: string | null;
  role: string;
};

@Injectable()
export class WsAuthGuard implements CanActivate {
  private readonly logger = new Logger(WsAuthGuard.name);
  private readonly jwtService: JwtService;

  constructor() {
    this.jwtService = new JwtService({ secret: env.sessionSecret });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn('Connection attempt without token');
        throw new UnauthorizedException('Token not provided');
      }

      // Validate token and get user
      const user = await this.validateToken(token);

      if (!user) {
        this.logger.warn('Invalid token provided');
        throw new UnauthorizedException('Invalid token');
      }

      // Attach user to socket for use in gateways
      client.data.user = user;

      this.logger.log(`User authenticated: ${user.id}`);
      return true;
    } catch (error) {
      this.logger.error('Authentication failed', error instanceof Error ? error.stack : 'Unknown error');
      throw new UnauthorizedException('Authentication failed');
    }
  }

  private async validateToken(token: string): Promise<any | null> {
    try {
      // Verify JWT token
      const decoded = await this.jwtService.verifyAsync<DevSessionPayload>(token, {
        secret: env.sessionSecret,
      });

      // Check if it's a dev session token
      if (decoded.kind !== DEV_SESSION_KIND) {
        return null;
      }

      // Fetch user from database
      if (!prisma) {
        // Fallback for testing without database
        return {
          id: decoded.userId,
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          organizationId: decoded.organizationId,
          role: decoded.role,
        };
      }

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: {
          memberships: {
            where: {
              organizationId: decoded.organizationId || undefined,
            },
            include: {
              organization: true,
            },
          },
        },
      });

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        organizationId: decoded.organizationId,
        role: decoded.role,
      };
    } catch (error) {
      this.logger.error('Token validation failed', error instanceof Error ? error.stack : 'Unknown error');
      return null;
    }
  }
}
