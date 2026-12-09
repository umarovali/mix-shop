import { z } from 'zod';
import { imageUrlSchema, linkSchema, storeIdSchema, text } from '../common/schemas.js';

const fields = {
  storeId: storeIdSchema,
  image: imageUrlSchema,
  title: text(80),
  subtitle: text(160),
  link: linkSchema,
  active: z.boolean(),
};

export const createBannerSchema = z.object({
  ...fields,
  title: fields.title.default(''),
  subtitle: fields.subtitle.default(''),
  link: fields.link.default(''),
  active: fields.active.default(true),
});
export type CreateBanner = z.infer<typeof createBannerSchema>;

// без значений по умолчанию: непереданные поля не меняются
export const updateBannerSchema = z.object(fields).partial();
export type UpdateBanner = z.infer<typeof updateBannerSchema>;

export const listBannersQuerySchema = z.object({ store: storeIdSchema.optional() });
export type ListBannersQuery = z.infer<typeof listBannersQuerySchema>;
