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
import { UseGuards, UseFilters } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { SocketService } from '../services/socket.service';
import { MessageService } from '../services/message.service';
import { TypingService } from '../services/typing.service';
import { Logger } from '@nestjs/common';
import { RedisConfig } from '../../config/redis.config';
import { WsAuthGuard } from '../guards/ws-auth.guard';
import { RateLimitGuard } from '../guards/rate-limit.guard';
import { WsExceptionFilter } from '../exceptions/ws-exception.filter';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
@UseGuards(WsAuthGuard, RateLimitGuard)
@UseFilters(WsExceptionFilter)
export class InquiryGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(InquiryGateway.name);

  constructor(
    private readonly socketService: SocketService,
    private readonly redisConfig: RedisConfig,
    private readonly messageService: MessageService,
    private readonly typingService: TypingService,
  ) {}

  async afterInit(server: Server) {
    // Setup Redis adapter for scaling
    const redisOptions = this.redisConfig.getRedisOptions();
    const pubClient = createClient({
      socket: {
        host: redisOptions.host,
        port: redisOptions.port,
      },
      password: redisOptions.password,
      database: redisOptions.db,
    });

    const subClient = pubClient.duplicate();

    await pubClient.connect();
    await subClient.connect();

    server.adapter(createAdapter(pubClient, subClient));

    this.socketService.setServer(server);
    this.logger.log('WebSocket Gateway initialized with Redis adapter');
  }

  handleConnection(client: Socket) {
    const user = client.data.user;
    this.logger.log(`User ${user.id} connected: ${client.id}`);

    // Join user's personal room
    client.join(`user:${user.id}`);
    this.socketService.handleConnection(client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.socketService.handleDisconnect(client);
  }

  @SubscribeMessage('join:inquiry')
  handleJoinInquiry(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { inquiryId: string },
  ) {
    const user = client.data.user;

    // Verify user has access to this inquiry
    // (Add your authorization logic here)

    client.join(`inquiry:${data.inquiryId}`);
    this.logger.log(`User ${user.id} joined inquiry ${data.inquiryId}`);

    return { event: 'joined', data: { inquiryId: data.inquiryId } };
  }

  @SubscribeMessage('leave:inquiry')
  handleLeaveInquiry(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { inquiryId: string },
  ) {
    client.leave(`inquiry:${data.inquiryId}`);
    this.logger.log(`Client left inquiry ${data.inquiryId}`);

    return { event: 'left', data: { inquiryId: data.inquiryId } };
  }

  @SubscribeMessage('message:send')
  async handleMessageSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      inquiryId: string;
      content: string;
    },
  ) {
    const user = client.data.user;

    try {
      // Save message to database
      const message = await this.messageService.createMessage({
        inquiryId: data.inquiryId,
        senderId: user.id,
        content: data.content,
        type: 'text',
      });

      // Broadcast to inquiry room
      this.socketService.emitToInquiry(
        data.inquiryId,
        'message:new',
        message,
      );

      return { event: 'message:sent', data: message };
    } catch (error) {
      this.logger.error('Failed to send message', error instanceof Error ? error.stack : String(error));
      client.emit('error', {
        message: 'Failed to send message',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  @SubscribeMessage('message:read')
  async handleMessageRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageId: string },
  ) {
    const user = client.data.user;

    try {
      const message = await this.messageService.markMessageAsRead(
        data.messageId,
        user.id,
      );

      // Notify sender that message was read
      this.socketService.emitToUser(
        message.senderId,
        'message:read',
        { messageId: message.id, readerId: user.id },
      );

      return { event: 'message:read', data: message };
    } catch (error) {
      this.logger.error('Failed to mark message as read', error instanceof Error ? error.stack : String(error));
    }
  }

  @SubscribeMessage('messages:history')
  async handleGetHistory(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { inquiryId: string; limit?: number },
  ) {
    try {
      const messages = await this.messageService.getInquiryMessages(
        data.inquiryId,
        data.limit,
      );

      client.emit('messages:history', { messages });
    } catch (error) {
      this.logger.error('Failed to get message history', error instanceof Error ? error.stack : String(error));
    }
  }

  @SubscribeMessage('typing:start')
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { inquiryId: string },
  ) {
    const user = client.data.user;
    this.typingService.setTyping(data.inquiryId, user.id);
    return { event: 'typing:started', data: { userId: user.id } };
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { inquiryId: string },
  ) {
    const user = client.data.user;
    this.typingService.removeTyping(data.inquiryId, user.id);
    return { event: 'typing:stopped', data: { userId: user.id } };
  }
}
