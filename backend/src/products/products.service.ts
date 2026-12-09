import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-errors.js';
import type { Product as ProductRow } from '../generated/prisma/client.js';
import type { CreateProduct, ListProductsQuery, UpdateProduct } from './products.schemas.js';

/** Ответ: как тип Product на фронтенде. */
export interface ProductDto {
  id: string;
  storeId: string;
  categoryId: string;
  name: string;
  sku: string;
  images: string[];
  description: string;
  specs: { label: string; value: string }[];
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  inStock: boolean;
  isNew: boolean;
}

export const toProductDto = (p: ProductRow): ProductDto => ({
  id: p.id,
  storeId: p.storeId,
  categoryId: p.categoryId,
  name: p.name,
  sku: p.sku,
  images: p.images,
  description: p.description,
  specs: p.specs as ProductDto['specs'],
  retailPrice: p.retailPrice,
  wholesalePrice: p.wholesalePrice,
  wholesaleMinQty: p.wholesaleMinQty,
  inStock: p.inStock,
  isNew: p.isNew,
});

const MESSAGES = { notFound: 'Товар не найден', unique: 'Такой артикул уже есть у другого товара' };

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Все товары (их ~500 — каталог фильтрует на месте). Порядок: как добавляли. */
  async list({ store, category }: ListProductsQuery) {
    const rows = await this.prisma.product.findMany({
      where: { storeId: store, categoryId: category },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(toProductDto);
  }

  async findOne(id: string) {
    const row = await this.prisma.product.findUnique({ where: { id } });
    if (!row) throw new NotFoundException(MESSAGES.notFound);
    return toProductDto(row);
  }

  async create(data: CreateProduct) {
    await this.assertCategoryInStore(data.categoryId, data.storeId);
    try {
      return toProductDto(await this.prisma.product.create({ data }));
    } catch (e) {
      mapPrismaError(e, MESSAGES);
    }
  }

  async update(id: string, data: UpdateProduct) {
    // магазин или категорию меняют — проверяем, что категория из того же магазина
    if (data.storeId !== undefined || data.categoryId !== undefined) {
      const current = await this.prisma.product.findUnique({ where: { id }, select: { storeId: true, categoryId: true } });
      if (!current) throw new NotFoundException(MESSAGES.notFound);
      await this.assertCategoryInStore(data.categoryId ?? current.categoryId, data.storeId ?? current.storeId);
    }
    try {
      return toProductDto(await this.prisma.product.update({ where: { id }, data }));
    } catch (e) {
      mapPrismaError(e, MESSAGES);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.product.delete({ where: { id } });
    } catch (e) {
      mapPrismaError(e, MESSAGES);
    }
  }

  private async assertCategoryInStore(categoryId: string, storeId: string) {
    const category = await this.prisma.category.findUnique({ where: { id: categoryId }, select: { storeId: true } });
    if (!category || category.storeId !== storeId) {
      throw new BadRequestException(['categoryId: Категория не из этого магазина']);
    }
  }
}
