import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from '../services/notification.service';
import { UseGuards, UseFilters } from '@nestjs/common';
import { WsAuthGuard } from '../guards/ws-auth.guard';
import { RateLimitGuard } from '../guards/rate-limit.guard';
import { Logger } from '@nestjs/common';
import { WsExceptionFilter } from '../exceptions/ws-exception.filter';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/notifications',
})
@UseGuards(WsAuthGuard, RateLimitGuard)
@UseFilters(WsExceptionFilter)
export class NotificationGateway implements OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(NotificationGateway.name);

  constructor(private readonly notificationService: NotificationService) {}

  afterInit(server: Server) {
    this.logger.log('Notification Gateway initialized');
  }

  @SubscribeMessage('notifications:get')
  async handleGetNotifications(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { unreadOnly?: boolean; limit?: number },
  ) {
    const user = client.data.user;
    const notifications = await this.notificationService.getUserNotifications(
      user.id,
      data,
    );

    client.emit('notifications:list', { notifications });
  }

  @SubscribeMessage('notifications:mark-read')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { notificationId: string },
  ) {
    const user = client.data.user;
    const notification = await this.notificationService.markAsRead(
      data.notificationId,
      user.id,
    );

    client.emit('notification:read', { notification });
  }

  @SubscribeMessage('notifications:mark-all-read')
  async handleMarkAllRead(@ConnectedSocket() client: Socket) {
    const user = client.data.user;
    const result = await this.notificationService.markAllAsRead(user.id);

    client.emit('notifications:all-read', { count: result.count });
  }

  @SubscribeMessage('notifications:unread-count')
  async handleGetUnreadCount(@ConnectedSocket() client: Socket) {
    const user = client.data.user;
    const count = await this.notificationService.getUnreadCount(user.id);

    client.emit('notifications:unread-count', { count });
  }
}
