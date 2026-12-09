import { z } from 'zod';
import { imageUrlSchema, requiredText, text } from '../common/schemas.js';

/** Изменение из админки: тексты и логотипы. Цвета — фирменные, не меняются. */
export const updateStoreSchema = z
  .object({
    name: requiredText(80, 'Введите название'),
    tagline: text(120),
    description: text(300),
    logo: imageUrlSchema,
    icon: imageUrlSchema,
  })
  .partial();
export type UpdateStore = z.infer<typeof updateStoreSchema>;
