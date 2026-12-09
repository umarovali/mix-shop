import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { idSchema } from '../common/schemas.js';
import { BannersService } from './banners.service.js';
import {
  createBannerSchema,
  listBannersQuerySchema,
  updateBannerSchema,
  type CreateBanner,
  type ListBannersQuery,
  type UpdateBanner,
} from './banners.schemas.js';

@Controller('banners')
export class BannersController {
  constructor(private readonly banners: BannersService) {}

  /** Для сайта: только включённые баннеры. ?store=sport */
  @Public()
  @Get()
  listActive(@Query({ schema: listBannersQuerySchema }) query: ListBannersQuery) {
    return this.banners.list(query.store, true);
  }

  /** Для админки: все, включая скрытые. Статичный путь — раньше ':id'. */
  @Get('all')
  listAll(@Query({ schema: listBannersQuerySchema }) query: ListBannersQuery) {
    return this.banners.list(query.store, false);
  }

  @Post()
  create(@Body({ schema: createBannerSchema }) body: CreateBanner) {
    return this.banners.create(body);
  }

  @Patch(':id')
  update(@Param('id', { schema: idSchema }) id: string, @Body({ schema: updateBannerSchema }) body: UpdateBanner) {
    return this.banners.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: idSchema }) id: string) {
    await this.banners.remove(id);
  }
}
