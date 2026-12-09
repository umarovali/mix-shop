import { Logger, StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule, ObserveInstrument } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { instrument: ObserveInstrument });
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  // все маршруты API — под /api, загруженные картинки — под /uploads
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors({
    origin: config
      .get('CORS_ORIGINS', { infer: true })
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  });
  app.useStaticAssets(config.get('UPLOAD_DIR', { infer: true }), {
    prefix: '/uploads/',
    // имена файлов уникальны — браузер может хранить их долго
    maxAge: '365d',
    immutable: true,
    index: false,
  });
  // за прокси (nginx) — настоящий IP клиента для ограничения частоты запросов
  app.set('trust proxy', 'loopback');
  app.enableShutdownHooks();

  const port = config.get('PORT', { infer: true });
  await app.listen(port);
  Logger.log(`API: http://localhost:${port}/api`, 'Bootstrap');
}
await bootstrap();
