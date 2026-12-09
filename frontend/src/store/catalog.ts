import { create } from 'zustand';
import { api } from '../api/client';
import type { Banner, Category, Product, Store } from '../types';

/**
 * Каталог сайта с сервера: магазины, категории, товары и включённые баннеры.
 * Загружается один раз при открытии сайта (~500 товаров — это немного), дальше фильтруется на месте.
 * Страницы показываются только после загрузки (см. Layout), поэтому функции ниже можно звать прямо в разметке.
 */
interface CatalogState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  stores: Store[];
  categories: Category[];
  products: Product[];
  banners: Banner[];
  load: () => Promise<void>;
}

export const useCatalog = create<CatalogState>()((set, get) => ({
  status: 'idle',
  stores: [],
  categories: [],
  products: [],
  banners: [],
  load: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading' });
    try {
      const [stores, categories, products, banners] = await Promise.all([
        api<Store[]>('/stores'),
        api<Category[]>('/categories'),
        api<Product[]>('/products'),
        api<Banner[]>('/banners'),
      ]);
      set({ status: 'ready', stores, categories, products, banners });
    } catch {
      set({ status: 'error' });
    }
  },
}));

const state = () => useCatalog.getState();

export const getStores = () => state().stores;
export const getCategories = () => state().categories;
export const getProducts = () => state().products;
export const getBanners = () => state().banners;

export const getStore = (id: string | undefined) => state().stores.find((s) => s.id === id);
export const getCategory = (id: string | undefined) => state().categories.find((c) => c.id === id);
export const getProduct = (id: string | undefined) => state().products.find((p) => p.id === id);
