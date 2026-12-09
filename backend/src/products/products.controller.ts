import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { idSchema } from '../common/schemas.js';
import { ProductsService } from './products.service.js';
import {
  createProductSchema,
  listProductsQuerySchema,
  updateProductSchema,
  type CreateProduct,
  type ListProductsQuery,
  type UpdateProduct,
} from './products.schemas.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  /** Каталог: ?store=med&category=... (оба необязательны). */
  @Public()
  @Get()
  list(@Query({ schema: listProductsQuerySchema }) query: ListProductsQuery) {
    return this.products.list(query);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', { schema: idSchema }) id: string) {
    return this.products.findOne(id);
  }

  @Post()
  create(@Body({ schema: createProductSchema }) body: CreateProduct) {
    return this.products.create(body);
  }

  @Patch(':id')
  update(@Param('id', { schema: idSchema }) id: string, @Body({ schema: updateProductSchema }) body: UpdateProduct) {
    return this.products.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: idSchema }) id: string) {
    await this.products.remove(id);
  }
}
