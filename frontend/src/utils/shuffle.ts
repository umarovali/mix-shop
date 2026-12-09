import type { Product } from '../types';

/** Генератор случайных чисел от «зерна»: одно зерно — один и тот же порядок. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Новое зерно — при каждом заходе на страницу. */
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Перемешать список. С одним и тем же зерном порядок не меняется —
 * пока покупатель на странице, карточки не прыгают (и подгрузка при прокрутке не сбивается).
 */
export function shuffle<T>(items: T[], seed: number): T[] {
  const rnd = random(seed);
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Сколько первых мест в каталоге «держат» для новинок и сколько новинок туда ставить. */
export const NEW_TOP_SLOTS = 6;
export const NEW_MAX_ON_TOP = 4;

/**
 * Порядок каталога «Рекомендуем»: всё вперемешку, а до 4 новинок — на случайных местах среди первых 6.
 * Остальные новинки (если их больше) перемешаны с обычными товарами.
 */
export function arrangeCatalog(products: Product[], seed: number): Product[] {
  const fresh = shuffle(
    products.filter((p) => p.isNew),
    seed,
  );
  const lead = fresh.slice(0, NEW_MAX_ON_TOP);
  const others = shuffle([...fresh.slice(NEW_MAX_ON_TOP), ...products.filter((p) => !p.isNew)], seed + 1);
  if (!lead.length) return others;

  const slots = Math.min(NEW_TOP_SLOTS, lead.length + others.length);
  // на какие из первых мест встанут новинки
  const places = new Set(shuffle([...Array(slots).keys()], seed + 2).slice(0, lead.length));
  const top: Product[] = [];
  let l = 0;
  let o = 0;
  for (let i = 0; i < slots; i++) top.push(places.has(i) ? lead[l++] : others[o++]);
  return [...top, ...others.slice(o)];
}
