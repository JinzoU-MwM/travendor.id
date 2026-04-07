import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly messageCounts = new Map<string, { count: number; resetTime: number }>();
  private readonly LIMIT = 100; // messages per minute
  private readonly WINDOW = 60000; // 1 minute

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: Socket = context.switchToWs().getClient();
    const userId = client.data.user?.id;

    if (!userId) {
      return false;
    }

    const now = Date.now();
    const userState = this.messageCounts.get(userId);

    if (!userState || now > userState.resetTime) {
      this.messageCounts.set(userId, { count: 1, resetTime: now + this.WINDOW });
      return true;
    }

    if (userState.count >= this.LIMIT) {
      this.logger.warn(`Rate limit exceeded for user ${userId}`);
      client.emit('error', { message: 'Rate limit exceeded' });
      return false;
    }

    userState.count++;
    return true;
  }
}
