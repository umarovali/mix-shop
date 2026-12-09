import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { idSchema } from '../common/schemas.js';
import { CategoriesService } from './categories.service.js';
import {
  createCategorySchema,
  listCategoriesQuerySchema,
  reorderCategoriesSchema,
  updateCategorySchema,
  type CreateCategory,
  type ListCategoriesQuery,
  type ReorderCategories,
  type UpdateCategory,
} from './categories.schemas.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  /** ?store=med — категории одного магазина, без него — все. */
  @Public()
  @Get()
  list(@Query({ schema: listCategoriesQuerySchema }) query: ListCategoriesQuery) {
    return this.categories.list(query.store);
  }

  @Post()
  create(@Body({ schema: createCategorySchema }) body: CreateCategory) {
    return this.categories.create(body);
  }

  /** Статичный путь — раньше ':id'. */
  @Put('order')
  reorder(@Body({ schema: reorderCategoriesSchema }) body: ReorderCategories) {
    return this.categories.reorder(body);
  }

  @Patch(':id')
  update(@Param('id', { schema: idSchema }) id: string, @Body({ schema: updateCategorySchema }) body: UpdateCategory) {
    return this.categories.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: idSchema }) id: string) {
    await this.categories.remove(id);
  }
}
