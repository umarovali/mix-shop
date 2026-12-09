export const ADMIN = '/admin';

/** Только цифры — для полей цены и количества. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
}

/** Поиск без учёта регистра и «ё». */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/ё/g, 'е').trim();
}
