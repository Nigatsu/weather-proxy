import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { env } from '@config/env';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  const port = env.PORT;
  await app.listen(port);
  Logger.log(`GraphQL ready at http://localhost:${port}/graphql`, 'Bootstrap');
}

bootstrap();
