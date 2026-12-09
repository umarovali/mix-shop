import type { Category, Product } from '../types';

const TRANSLIT: Record<string, string> = {
  а: 'A', б: 'B', в: 'V', г: 'G', д: 'D', е: 'E', ё: 'E', ж: 'Z', з: 'Z', и: 'I', й: 'I', к: 'K', л: 'L', м: 'M',
  н: 'N', о: 'O', п: 'P', р: 'R', с: 'S', т: 'T', у: 'U', ф: 'F', х: 'H', ц: 'C', ч: 'C', ш: 'S', щ: 'S', ы: 'Y',
  э: 'E', ю: 'U', я: 'Y',
};

/** «Кухонные принадлежности» → «KP», «Хранение» → «HR». */
function initials(name: string): string {
  const words = name.toLowerCase().match(/[a-zа-яё]+/g) ?? [];
  const latin = (ch: string) => TRANSLIT[ch] ?? (/[a-z]/.test(ch) ? ch.toUpperCase() : '');
  const letters = words.length >= 2 ? words.slice(0, 2).map((w) => latin(w[0])) : [...(words[0] ?? '')].slice(0, 2).map(latin);
  return letters.join('');
}

const SKU_RE = /^([A-Z]{1,6})-(\d+)$/;

/**
 * Артикул для нового товара: префикс как у других товаров этой категории (KB-101, KB-102 → KB-111),
 * у новой категории — из первых букв названия. Номер — следующий свободный.
 */
export function suggestSku(category: Category | undefined, products: Product[]): string {
  if (!category) return '';
  const counts = new Map<string, number>();
  for (const p of products) {
    if (p.categoryId !== category.id) continue;
    const m = p.sku.match(SKU_RE);
    if (m) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
  }
  const prefix = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? (initials(category.name) || 'MX');

  const taken = new Set(products.map((p) => p.sku.toUpperCase()));
  let n = 100;
  for (const p of products) {
    const m = p.sku.match(SKU_RE);
    if (m && m[1] === prefix) n = Math.max(n, Number(m[2]));
  }
  do n++;
  while (taken.has(`${prefix}-${n}`));
  return `${prefix}-${n}`;
}
