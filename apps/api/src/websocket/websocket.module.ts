import { Module } from '@nestjs/common';
import { SocketService } from './services/socket.service';
import { MessageService } from './services/message.service';
import { TypingService } from './services/typing.service';
import { InquiryGateway } from './gateways/inquiry.gateway';
import { WebsocketController } from './websocket.controller';
import { RedisConfig } from '../config/redis.config';
import { WsAuthGuard } from './guards/ws-auth.guard';

@Module({
  controllers: [WebsocketController],
  providers: [
    SocketService,
    MessageService,
    TypingService,
    InquiryGateway,
    RedisConfig,
    WsAuthGuard,
  ],
  exports: [SocketService, MessageService, TypingService],
})
export class WebsocketModule {}
