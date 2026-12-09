import { z } from 'zod';
import { idSchema, imageUrlSchema, priceSchema, requiredText, storeIdSchema, text } from '../common/schemas.js';

const specSchema = z.object({ label: text(60), value: text(200) });

/** Поля товара без значений по умолчанию — общие для создания и изменения. */
const fields = {
  storeId: storeIdSchema,
  categoryId: idSchema,
  name: requiredText(200, 'Введите название'),
  sku: requiredText(40, 'Введите артикул').transform((v) => v.toUpperCase()),
  images: z.array(imageUrlSchema).max(20),
  description: text(3000),
  // пустые строки характеристик не сохраняем
  specs: z
    .array(specSchema)
    .max(40)
    .transform((list) => list.filter((s) => s.label && s.value)),
  retailPrice: priceSchema,
  wholesalePrice: priceSchema,
  wholesaleMinQty: z.number().int().min(1, 'Опт: минимум 1 шт.').max(100_000),
  inStock: z.boolean(),
  isNew: z.boolean(),
};

/** Новый товар. Обе цены обязательны: товар продаётся и в рознице, и оптом. */
export const createProductSchema = z.object({
  ...fields,
  images: fields.images.default([]),
  description: fields.description.default(''),
  specs: fields.specs.default([]),
  wholesaleMinQty: fields.wholesaleMinQty.default(1),
  inStock: fields.inStock.default(true),
  isNew: fields.isNew.default(false),
});
export type CreateProduct = z.infer<typeof createProductSchema>;

/**
 * Изменение: любые поля, присланное поле должно быть правильным.
 * Без значений по умолчанию — иначе в Zod 4 непереданные поля (фото, наличие) затёрлись бы.
 */
export const updateProductSchema = z.object(fields).partial();
export type UpdateProduct = z.infer<typeof updateProductSchema>;

export const listProductsQuerySchema = z.object({
  store: storeIdSchema.optional(),
  category: idSchema.optional(),
});
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
