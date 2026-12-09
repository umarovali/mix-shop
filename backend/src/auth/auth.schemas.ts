import { z } from 'zod';
import { normalizePhone } from './phone.js';

export const PASSWORD_MIN = 8;

/** Номер в любом привычном виде → 996XXXXXXXXX. */
export const phoneSchema = z
  .string()
  .max(32)
  .transform((v, ctx) => {
    const phone = normalizePhone(v);
    if (!phone) {
      ctx.addIssue({ code: 'custom', message: 'Номер: 9 цифр после +996' });
      return z.NEVER;
    }
    return phone;
  });

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, 'Введите пароль').max(200),
});
export type LoginBody = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Введите текущий пароль').max(200),
    newPassword: z.string().min(PASSWORD_MIN, `Новый пароль: не короче ${PASSWORD_MIN} символов`).max(200),
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ['newPassword'],
    message: 'Новый пароль совпадает с текущим',
  });
export type ChangePasswordBody = z.infer<typeof changePasswordSchema>;
