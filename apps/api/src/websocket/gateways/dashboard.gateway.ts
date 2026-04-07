import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { DashboardService } from '../services/dashboard.service';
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
  namespace: '/dashboard',
})
@UseGuards(WsAuthGuard, RateLimitGuard)
@UseFilters(WsExceptionFilter)
export class DashboardGateway implements OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(DashboardGateway.name);

  constructor(private readonly dashboardService: DashboardService) {}

  afterInit(server: Server) {
    this.logger.log('Dashboard Gateway initialized');
  }

  @SubscribeMessage('dashboard:stats:get')
  async handleGetStats(@ConnectedSocket() client: Socket) {
    const stats = this.dashboardService.getCurrentStats();
    client.emit('dashboard:stats', stats);
  }
}
