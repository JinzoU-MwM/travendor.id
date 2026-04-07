import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PresenceService } from '../services/presence.service';
import { WsAuthGuard } from '../guards/ws-auth.guard';
import { RateLimitGuard } from '../guards/rate-limit.guard';
import { UseGuards, UseFilters } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { WsExceptionFilter } from '../exceptions/ws-exception.filter';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/presence',
})
@UseGuards(WsAuthGuard, RateLimitGuard)
@UseFilters(WsExceptionFilter)
export class PresenceGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(PresenceGateway.name);

  constructor(private readonly presenceService: PresenceService) {}

  afterInit(server: Server) {
    this.logger.log('Presence Gateway initialized');
  }

  async handleConnection(client: Socket) {
    const user = client.data.user;
    await this.presenceService.setUserOnline(user.id, client.id);
  }

  async handleDisconnect(client: Socket) {
    const user = client.data.user;
    await this.presenceService.setUserOffline(user.id, client.id);
  }

  @SubscribeMessage('presence:get')
  async handleGetPresence(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId?: string },
  ) {
    const userId = data.userId || client.data.user.id;
    const presence = await this.presenceService.getUserPresence(userId);

    client.emit('presence:status', presence);
  }

  @SubscribeMessage('presence:online-users')
  async handleGetOnlineUsers(@ConnectedSocket() client: Socket) {
    const onlineUsers = await this.presenceService.getOnlineUsers();
    client.emit('presence:online-users', { userIds: onlineUsers });
  }

  @SubscribeMessage('presence:set-away')
  async handleSetAway(@ConnectedSocket() client: Socket) {
    const user = client.data.user;
    await this.presenceService.setAwayStatus(user.id);
  }
}
