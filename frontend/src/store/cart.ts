import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SALE_MODE } from '../config/mode';

/**
 * Строка корзины. Один и тот же товар с разными комментариями — разные строки:
 * «Гиря — 16 кг» × 2 и «Гиря — 24 кг» × 1.
 */
export interface CartItem {
  /** ключ строки */
  id: string;
  productId: string;
  qty: number;
  /** пожелание покупателя к товару: вес, цвет, размер — уходит в сообщение WhatsApp */
  note: string;
}

interface CartState {
  items: CartItem[];
  /** тот же товар с тем же комментарием прибавляется к своей строке */
  add: (productId: string, qty: number, note?: string) => void;
  /** qty <= 0 удаляет строку */
  setQty: (lineId: string, qty: number) => void;
  remove: (lineId: string) => void;
  setNote: (lineId: string, note: string) => void;
  clear: () => void;
}

/** Комментарий для сравнения: без лишних пробелов и регистра — «16 кг» и «16  КГ » одно и то же. */
const noteKey = (note: string) => note.trim().replace(/\s+/g, ' ').toLowerCase();

export const sameLine = (item: CartItem, productId: string, note: string) =>
  item.productId === productId && noteKey(item.note) === noteKey(note);

const newLineId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Корзина хранится в браузере. У опта и розницы корзины раздельные — цены разные. */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (productId, qty, note = '') =>
        set((s) => {
          const existing = s.items.find((i) => sameLine(i, productId, note));
          return {
            items: existing
              ? s.items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + qty } : i))
              : [...s.items, { id: newLineId(), productId, qty, note: note.trim() }],
          };
        }),
      setQty: (lineId, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.id !== lineId)
              : s.items.map((i) => (i.id === lineId ? { ...i, qty } : i)),
        })),
      remove: (lineId) => set((s) => ({ items: s.items.filter((i) => i.id !== lineId) })),
      setNote: (lineId, note) =>
        set((s) => ({ items: s.items.map((i) => (i.id === lineId ? { ...i, note } : i)) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: `mixshop-cart-${SALE_MODE}`,
      storage: createJSONStorage(() => localStorage),
      // v0: строки без id и комментария, по одной на товар
      version: 1,
      migrate: (persisted, version) => {
        const state = persisted as { items?: Partial<CartItem>[] };
        if (version < 1) {
          state.items = (state.items ?? []).map((i) => ({
            ...i,
            id: i.id ?? i.productId,
            note: i.note ?? '',
          }));
        }
        return state as CartState;
      },
    },
  ),
);

/** Количество позиций (не штук) — для значка корзины. */
export const useCartCount = () => useCartStore((s) => s.items.length);

/** Строка корзины для товара с этим комментарием (пустой комментарий — товар без пожеланий). */
export const useCartLine = (productId: string, note = '') =>
  useCartStore((s) => s.items.find((i) => sameLine(i, productId, note)));

/** Все строки корзины с этим товаром. */
export const useProductLines = (productId: string) => {
  const items = useCartStore((s) => s.items);
  return items.filter((i) => i.productId === productId);
};
