import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-errors.js';
import type { Store as StoreRow } from '../generated/prisma/client.js';
import type { UpdateStore } from './stores.schemas.js';

/** Ответ: как тип Store на фронтенде. */
export interface StoreDto {
  id: string;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  icon: string;
  colors: Record<string, string>;
}

const toDto = (s: StoreRow): StoreDto => ({
  id: s.id,
  name: s.name,
  tagline: s.tagline,
  description: s.description,
  logo: s.logo,
  icon: s.icon,
  colors: s.colors as Record<string, string>,
});

@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    return (await this.prisma.store.findMany({ orderBy: { position: 'asc' } })).map(toDto);
  }

  async update(id: string, data: UpdateStore) {
    try {
      return toDto(await this.prisma.store.update({ where: { id }, data }));
    } catch (e) {
      mapPrismaError(e, { notFound: 'Магазин не найден' });
    }
  }
}
