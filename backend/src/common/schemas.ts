import { z } from 'zod';

// сообщения об ошибках проверки — по-русски (админка показывает их как есть)
z.config(z.locales.ru());

export const STORE_IDS = ['plus', 'sport', 'med'] as const;
export const storeIdSchema = z.enum(STORE_IDS, { error: 'Магазин: plus, sport или med' });

/** id из URL: cuid или человекочитаемый id из начальных данных (med-corsets, sibote-st-2223). */
export const idSchema = z.string().trim().min(1).max(100);

/** Текст с обрезкой пробелов. */
export const text = (max: number) => z.string().trim().max(max);
export const requiredText = (max: number, message: string) => z.string().trim().min(1, message).max(max);

/**
 * Адрес картинки: загруженная (/uploads/...), из фронтенда (/products/..., /logos/...) или внешняя https.
 * Без javascript: и прочих схем.
 */
export const imageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v.startsWith('/') || v.startsWith('https://'), 'Картинка: путь /... или https://');

/** Ссылка баннера: путь на сайте или https, пусто — без ссылки. */
export const linkSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || v.startsWith('/') || v.startsWith('https://'), 'Ссылка: путь /... или https://');

/** Цена в сомах: целое число больше нуля. */
export const priceSchema = z.number({ error: 'Укажите цену' }).int('Цена — целое число').positive('Цена больше нуля').max(100_000_000);
