import { Module } from '@nestjs/common';
import { SocketService } from './services/socket.service';
import { MessageService } from './services/message.service';
import { TypingService } from './services/typing.service';
import { PresenceService } from './services/presence.service';
import { NotificationService } from './services/notification.service';
import { DashboardService } from './services/dashboard.service';
import { InquiryGateway } from './gateways/inquiry.gateway';
import { PresenceGateway } from './gateways/presence.gateway';
import { NotificationGateway } from './gateways/notification.gateway';
import { DashboardGateway } from './gateways/dashboard.gateway';
import { WebsocketController } from './websocket.controller';
import { RedisConfig } from '../config/redis.config';
import { WsAuthGuard } from './guards/ws-auth.guard';

@Module({
  controllers: [WebsocketController],
  providers: [
    SocketService,
    MessageService,
    TypingService,
    PresenceService,
    NotificationService,
    DashboardService,
    InquiryGateway,
    PresenceGateway,
    NotificationGateway,
    DashboardGateway,
    RedisConfig,
    WsAuthGuard,
  ],
  exports: [
    SocketService,
    MessageService,
    TypingService,
    PresenceService,
    NotificationService,
    DashboardService,
  ],
})
export class WebsocketModule {}
