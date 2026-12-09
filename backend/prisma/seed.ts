/**
 * Начальные данные: магазины, категории, товары и баннеры из тестового каталога фронтенда.
 * Запуск: npm run db:seed. Повторный запуск обновляет те же записи (по id), новые из админки не трогает.
 *
 * Для боевого сервера — только три магазина, без тестовых категорий, товаров и баннеров:
 *   SEED_ONLY_STORES=1 npm run db:seed
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { STORES } from '../../frontend/src/data/stores.ts';
import { CATEGORIES, PRODUCTS } from '../../frontend/src/data/products.ts';
import { BANNERS } from '../../frontend/src/data/banners.ts';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

/** Оптовая цена обязательна. У товаров «только розница» из макета считаем её от розничной. */
const wholesaleOf = (retail: number, wholesale?: number) => wholesale ?? Math.round((retail * 0.82) / 10) * 10;

async function main() {
  for (const [position, s] of STORES.entries()) {
    const data = {
      name: s.name,
      tagline: s.tagline,
      description: s.description,
      logo: s.logo,
      icon: s.icon,
      colors: { ...s.colors },
      position,
    };
    await prisma.store.upsert({ where: { id: s.id }, create: { id: s.id, ...data }, update: data });
  }
  if (process.env.SEED_ONLY_STORES === '1') return;

  const positions = new Map<string, number>();
  for (const c of CATEGORIES) {
    const position = positions.get(c.storeId) ?? 0;
    positions.set(c.storeId, position + 1);
    const data = { storeId: c.storeId, name: c.name, icon: c.icon ?? null, position };
    await prisma.category.upsert({ where: { id: c.id }, create: { id: c.id, ...data }, update: data });
  }

  // createdAt по порядку — товары выводятся в том же порядке, что в макете
  const start = Date.UTC(2026, 0, 1);
  for (const [i, p] of PRODUCTS.entries()) {
    const retailPrice = p.retailPrice ?? p.wholesalePrice ?? 0;
    const data = {
      storeId: p.storeId,
      categoryId: p.categoryId,
      name: p.name,
      sku: p.sku,
      images: p.images,
      description: p.description,
      specs: p.specs.map((s) => ({ label: s.label, value: s.value })),
      retailPrice,
      wholesalePrice: wholesaleOf(retailPrice, p.wholesalePrice),
      wholesaleMinQty: Math.max(1, p.wholesaleMinQty ?? 1),
      inStock: p.inStock,
    };
    await prisma.product.upsert({
      where: { id: p.id },
      create: { id: p.id, ...data, createdAt: new Date(start + i * 1000) },
      update: data,
    });
  }

  for (const [position, b] of BANNERS.entries()) {
    const data = { storeId: b.storeId, image: b.image, title: b.title, subtitle: b.subtitle ?? '', link: b.link, active: b.active, position };
    await prisma.banner.upsert({ where: { id: b.id }, create: { id: b.id, ...data }, update: data });
  }

  console.log(
    `Готово: магазинов ${STORES.length}, категорий ${CATEGORIES.length}, товаров ${PRODUCTS.length}, баннеров ${BANNERS.length}`,
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
