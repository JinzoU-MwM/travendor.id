import { Test, TestingModule } from '@nestjs/testing';
import { RedisConfig } from './redis.config';

describe('RedisConfig', () => {
  it('should provide Redis connection options', () => {
    const config = new RedisConfig();
    const options = config.getRedisOptions();

    expect(options).toBeDefined();
    expect(options.host).toBeDefined();
    expect(options.port).toBeDefined();
  });
});
