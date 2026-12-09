import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-errors.js';
import type { Category as CategoryRow } from '../generated/prisma/client.js';
import type { CreateCategory, ReorderCategories, UpdateCategory } from './categories.schemas.js';

/** Ответ: как тип Category на фронтенде. */
export interface CategoryDto {
  id: string;
  storeId: string;
  name: string;
  icon?: string;
}

const toDto = (c: CategoryRow): CategoryDto => ({
  id: c.id,
  storeId: c.storeId,
  name: c.name,
  ...(c.icon ? { icon: c.icon } : {}),
});

const NOT_FOUND = 'Категория не найдена';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Порядок: магазины по порядку, внутри — как расставил админ. */
  async list(storeId?: string) {
    const rows = await this.prisma.category.findMany({
      where: { storeId },
      orderBy: [{ store: { position: 'asc' } }, { position: 'asc' }],
    });
    return rows.map(toDto);
  }

  /** Новая категория встаёт в конец списка своего магазина. */
  async create({ storeId, name, icon }: CreateCategory) {
    return this.prisma.$transaction(async (tx) => {
      const last = await tx.category.aggregate({ where: { storeId }, _max: { position: true } });
      const row = await tx.category.create({
        data: { storeId, name, icon: icon || null, position: (last._max.position ?? -1) + 1 },
      });
      return toDto(row);
    });
  }

  async update(id: string, { name, icon }: UpdateCategory) {
    try {
      const row = await this.prisma.category.update({
        where: { id },
        data: { name, ...(icon !== undefined ? { icon: icon || null } : {}) },
      });
      return toDto(row);
    } catch (e) {
      mapPrismaError(e, { notFound: NOT_FOUND });
    }
  }

  /** Категорию с товарами база удалить не даст (onDelete: Restrict) → 409. */
  async remove(id: string) {
    try {
      await this.prisma.category.delete({ where: { id } });
    } catch (e) {
      mapPrismaError(e, { notFound: NOT_FOUND, inUse: 'В категории есть товары: сначала перенесите или удалите их' });
    }
  }

  async reorder({ storeId, ids }: ReorderCategories) {
    const existing = await this.prisma.category.findMany({ where: { storeId }, select: { id: true } });
    const unique = new Set(ids);
    const same = existing.length === ids.length && unique.size === ids.length && existing.every((c) => unique.has(c.id));
    if (!same) throw new BadRequestException('Передайте все категории магазина, каждую один раз');
    await this.prisma.$transaction(
      ids.map((id, position) => this.prisma.category.update({ where: { id }, data: { position } })),
    );
    return this.list(storeId);
  }
}
