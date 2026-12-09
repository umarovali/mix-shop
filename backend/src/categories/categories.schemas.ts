import { z } from 'zod';
import { idSchema, requiredText, storeIdSchema } from '../common/schemas.js';

/** Ключ иконки из frontend/src/config/categoryIcons.ts; пусто — нейтральная иконка. */
const iconSchema = z.string().trim().max(40).regex(/^[a-z0-9-]*$/, 'Иконка: ключ из списка');

export const createCategorySchema = z.object({
  storeId: storeIdSchema,
  name: requiredText(80, 'Введите название'),
  icon: iconSchema.optional(),
});
export type CreateCategory = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = z.object({ name: requiredText(80, 'Введите название'), icon: iconSchema }).partial();
export type UpdateCategory = z.infer<typeof updateCategorySchema>;

/** Новый порядок: все id категорий магазина по порядку. */
export const reorderCategoriesSchema = z.object({ storeId: storeIdSchema, ids: z.array(idSchema).min(1).max(500) });
export type ReorderCategories = z.infer<typeof reorderCategoriesSchema>;

export const listCategoriesQuerySchema = z.object({ store: storeIdSchema.optional() });
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuerySchema>;
