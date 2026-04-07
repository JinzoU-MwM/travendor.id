import { Module } from '@nestjs/common';
import { SocketService } from './services/socket.service';
import { InquiryGateway } from './gateways/inquiry.gateway';

@Module({
  providers: [SocketService, InquiryGateway],
  exports: [SocketService],
})
export class WebsocketModule {}
