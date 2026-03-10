import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import fastifyFormbody from '@fastify/formbody';
import { AppModule } from './app.module';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { startQueueWorkers } from './lib/jobs';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter(), {
    bufferLogs: true,
  });

  await app.register(fastifyCookie as never);
  await app.register(fastifyCors as never, {
    origin: env.appBaseUrl.origin,
    credentials: true,
  });
  await app.register(fastifyFormbody as never);

  app.setGlobalPrefix('api');

  await startQueueWorkers();
  await app.listen(env.port, '0.0.0.0');
  logger.info('api_started', { port: env.port });
}

bootstrap().catch((error) => {
  logger.error('api_bootstrap_failed', { message: error instanceof Error ? error.message : 'unknown' });
  process.exit(1);
});
