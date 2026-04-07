import { Catch, ArgumentsHost, ExceptionFilter, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';

@Catch()
export class WsExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(WsExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const client = host.switchToWs().getClient() as Socket;

    this.logger.error(
      `WebSocket error for client ${client.id}: ${exception.message}`,
      exception.stack,
    );

    const errorResponse = {
      event: 'error',
      data: {
        message: exception.message || 'An unexpected error occurred',
        code: exception.code || 'INTERNAL_ERROR',
        timestamp: new Date().toISOString(),
      },
    };

    client.emit('error', errorResponse);
  }
}
