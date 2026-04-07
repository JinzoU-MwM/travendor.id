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
import { UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { SocketService } from '../services/socket.service';
import { Logger } from '@nestjs/common';
import { RedisConfig } from '../../config/redis.config';
import { WsAuthGuard } from '../guards/ws-auth.guard';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
@UseGuards(WsAuthGuard)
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
  handleMessageSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      inquiryId: string;
      content: string;
    },
  ) {
    const user = client.data.user;

    const message = {
      id: `msg_${Date.now()}`,
      inquiryId: data.inquiryId,
      userId: user.id,
      content: data.content,
      createdAt: new Date().toISOString(),
    };

    this.socketService.emitToInquiry(data.inquiryId, 'message:new', message);

    return { event: 'message:sent', data: message };
  }
}
