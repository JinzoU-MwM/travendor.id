import { Test, TestingModule } from '@nestjs/testing';
import { WebsocketModule } from './websocket.module';

describe('WebsocketModule', () => {
  it('should be defined', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [WebsocketModule],
    }).compile();

    expect(module.get<WebsocketModule>(WebsocketModule)).toBeDefined();
  });

  it('should export SocketService', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [WebsocketModule],
    }).compile();

    const service = module.get('SocketService');
    expect(service).toBeDefined();
  });
});
