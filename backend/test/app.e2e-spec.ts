import { Test, type TestingModule } from '@nestjs/testing';
import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// Нужна запущенная база из .env (npm run db:start) с начальными данными (npm run db:seed).
describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('отдаёт три магазина без входа', async () => {
    const res = await request(app.getHttpServer()).get('/api/stores').expect(200);
    expect(res.body.map((s: { id: string }) => s.id)).toEqual(['plus', 'sport', 'med']);
  });

  it('не даёт менять товары без входа', async () => {
    await request(app.getHttpServer()).post('/api/products').send({}).expect(401);
  });

  it('отвечает 400 на неизвестный магазин в фильтре', async () => {
    await request(app.getHttpServer()).get('/api/products?store=xxx').expect(400);
  });
});
