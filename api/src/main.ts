import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // In production, FRONTEND_URL limits browser access to the deployed client.
  // Several origins can be given, separated by commas. When it is not set
  // (local development), any origin is allowed.
  const origins = process.env.FRONTEND_URL?.split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
  app.enableCors(origins?.length ? { origin: origins } : undefined);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();