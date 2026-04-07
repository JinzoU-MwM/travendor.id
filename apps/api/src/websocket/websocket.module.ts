import { Module } from '@nestjs/common';
import { SocketService } from './services/socket.service';
import { InquiryGateway } from './gateways/inquiry.gateway';
import { WebsocketController } from './websocket.controller';

@Module({
  controllers: [WebsocketController],
  providers: [SocketService, InquiryGateway],
  exports: [SocketService],
})
export class WebsocketModule {}
