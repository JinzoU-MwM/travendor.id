import { Module } from '@nestjs/common';
import { SocketService } from './services/socket.service';
import { InquiryGateway } from './gateways/inquiry.gateway';
import { WebsocketController } from './websocket.controller';
import { RedisConfig } from '../config/redis.config';

@Module({
  controllers: [WebsocketController],
  providers: [SocketService, InquiryGateway, RedisConfig],
  exports: [SocketService],
})
export class WebsocketModule {}
