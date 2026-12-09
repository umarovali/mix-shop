import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { createObserveModule } from '@nestjs/observe';
import { validateEnv, type Env } from './config/env.js';
import { AuthModule } from './auth/auth.module.js';
import { StoresModule } from './stores/stores.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ProductsModule } from './products/products.module.js';
import { BannersModule } from './banners/banners.module.js';
import { UploadsModule } from './uploads/uploads.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

/** Ограничение частоты запросов. Импортируется после AuthenticationModule: глобальные guard'ы идут по порядку. */
@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        throttlers: [{ ttl: 60_000, limit: config.get('THROTTLE_LIMIT', { infer: true }) }],
      }),
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
class RateLimitModule {}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Трассировка и ошибки в NestJS Observe — работает, когда в .env есть ключи (npx @nestjs/observe link)
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    // Все маршруты закрыты входом; открытые для сайта помечены @Public()
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        // токен суперадмина живёт 7 дней, потом вход заново
        accessToken: { key: config.get('JWT_SECRET', { infer: true }), ttl: '7d' },
        refreshToken: false,
      }),
    }),
    RateLimitModule,
    AuthModule,
    StoresModule,
    CategoriesModule,
    ProductsModule,
    BannersModule,
    UploadsModule,
  ],
})
export class AppModule {}
