import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-errors.js';
import type { Banner as BannerRow } from '../generated/prisma/client.js';
import type { CreateBanner, UpdateBanner } from './banners.schemas.js';

/** Ответ: как тип Banner на фронтенде. */
export interface BannerDto {
  id: string;
  storeId: string;
  image: string;
  title: string;
  subtitle: string;
  link: string;
  active: boolean;
}

const toDto = (b: BannerRow): BannerDto => ({
  id: b.id,
  storeId: b.storeId,
  image: b.image,
  title: b.title,
  subtitle: b.subtitle,
  link: b.link,
  active: b.active,
});

const NOT_FOUND = { notFound: 'Баннер не найден' };

@Injectable()
export class BannersService {
  constructor(private readonly prisma: PrismaService) {}

  /** onlyActive — для сайта: скрытые баннеры не отдаём. */
  async list(storeId: string | undefined, onlyActive: boolean) {
    const rows = await this.prisma.banner.findMany({
      where: { storeId, ...(onlyActive ? { active: true } : {}) },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map(toDto);
  }

  /** Новый баннер — в конец списка магазина. */
  async create(data: CreateBanner) {
    return this.prisma.$transaction(async (tx) => {
      const last = await tx.banner.aggregate({ where: { storeId: data.storeId }, _max: { position: true } });
      return toDto(await tx.banner.create({ data: { ...data, position: (last._max.position ?? -1) + 1 } }));
    });
  }

  async update(id: string, data: UpdateBanner) {
    try {
      return toDto(await this.prisma.banner.update({ where: { id }, data }));
    } catch (e) {
      mapPrismaError(e, NOT_FOUND);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.banner.delete({ where: { id } });
    } catch (e) {
      mapPrismaError(e, NOT_FOUND);
    }
  }
}
