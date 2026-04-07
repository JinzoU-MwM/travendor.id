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
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { SocketService } from '../services/socket.service';
import { Logger } from '@nestjs/common';
import { RedisConfig } from '../../config/redis.config';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class InquiryGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(InquiryGateway.name);

  constructor(
    private readonly socketService: SocketService,
    private readonly redisConfig: RedisConfig,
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
    this.logger.log(`Client connected: ${client.id}`);
    this.socketService.handleConnection(client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.socketService.handleDisconnect(client);
  }

  @SubscribeMessage('join:inquiry')
  handleJoinInquiry(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { inquiryId: string; userId: string },
  ) {
    client.join(`inquiry:${data.inquiryId}`);
    client.join(`user:${data.userId}`);
    this.logger.log(`User ${data.userId} joined inquiry ${data.inquiryId}`);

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
  handleMessageSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      inquiryId: string;
      userId: string;
      content: string;
    },
  ) {
    const message = {
      id: `msg_${Date.now()}`,
      inquiryId: data.inquiryId,
      userId: data.userId,
      content: data.content,
      createdAt: new Date().toISOString(),
    };

    this.socketService.emitToInquiry(data.inquiryId, 'message:new', message);

    return { event: 'message:sent', data: message };
  }
}
