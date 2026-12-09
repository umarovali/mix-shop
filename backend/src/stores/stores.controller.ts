import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { storeIdSchema } from '../common/schemas.js';
import { StoresService } from './stores.service.js';
import { updateStoreSchema, type UpdateStore } from './stores.schemas.js';

@Controller('stores')
export class StoresController {
  constructor(private readonly stores: StoresService) {}

  @Public()
  @Get()
  list() {
    return this.stores.list();
  }

  @Patch(':id')
  update(@Param('id', { schema: storeIdSchema }) id: string, @Body({ schema: updateStoreSchema }) body: UpdateStore) {
    return this.stores.update(id, body);
  }
}
