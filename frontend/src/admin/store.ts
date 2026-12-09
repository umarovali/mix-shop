import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api, ApiError } from '../api/client';
import { useCatalog } from '../store/catalog';
import type { Banner, Category, Product, Store } from '../types';

/* ---------- Вход и профиль ---------- */

/** Минимальная длина нового пароля (сервер проверяет то же). */
export const PASSWORD_MIN = 8;

interface AuthState {
  /** токен входа, живёт 7 дней; null — не вошли */
  token: string | null;
  /** телефон суперадмина без +996, 9 цифр */
  phone: string;
  /** бросает ApiError: неверный номер/пароль (401), слишком много попыток (429) */
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  /**
   * Смена пароля в профиле. Сервер проверяет текущий пароль и выдаёт новый токен,
   * старые (на других устройствах) перестают действовать.
   * Если пароль забыт — его сбрасывают на сервере, восстановления по почте нет.
   */
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

interface TokenResponse {
  accessToken: string;
}

export const useAdminAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      phone: '',
      login: async (phone, password) => {
        const { accessToken } = await api<TokenResponse>('/auth/login', {
          method: 'POST',
          body: { phone: `+996${phone.replace(/\D/g, '')}`, password },
        });
        set({ token: accessToken, phone: phone.replace(/\D/g, '') });
      },
      logout: () => {
        set({ token: null, phone: '' });
        useAdminStore.getState().reset();
      },
      changePassword: async (currentPassword, newPassword) => {
        const { accessToken } = await adminApi<TokenResponse>('/auth/password', {
          method: 'POST',
          body: { currentPassword, newPassword },
        });
        if (get().token) set({ token: accessToken });
      },
    }),
    // localStorage — вход сохраняется и после закрытия вкладки (пока не истечёт токен)
    { name: 'mixshop-admin-auth', storage: createJSONStorage(() => localStorage) },
  ),
);

/**
 * Запрос от имени админа. Истёк вход (401) — выходим, админка покажет форму входа.
 * После любого изменения каталог сайта в этой вкладке перезагрузится при следующем заходе.
 */
async function adminApi<T>(path: string, options: Parameters<typeof api>[1] = {}): Promise<T> {
  try {
    const result = await api<T>(path, { ...options, token: useAdminAuth.getState().token });
    if (options.method && options.method !== 'GET') useCatalog.setState({ status: 'idle' });
    return result;
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) useAdminAuth.getState().logout();
    throw e;
  }
}

/** Загрузка картинки на сервер → адрес (/uploads/...). Сервер сжимает её в WebP. */
export async function uploadImage(file: File, kind: 'product' | 'banner' | 'logo'): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const { url } = await adminApi<{ url: string }>(`/uploads?kind=${kind}`, { method: 'POST', form });
  return url;
}

/* ---------- Данные админки ---------- */

export type ProductInput = Omit<Product, 'id'>;
export type CategoryInput = Pick<Category, 'storeId' | 'name' | 'icon'>;
export type StoreInput = Pick<Store, 'name' | 'tagline' | 'description' | 'icon'>;
export type BannerInput = Omit<Banner, 'id'>;

interface AdminData {
  status: 'idle' | 'loading' | 'ready' | 'error';
  stores: Store[];
  categories: Category[];
  products: Product[];
  banners: Banner[];

  /** всё сразу после входа */
  load: () => Promise<void>;
  reset: () => void;

  /** без id — новый товар; возвращает сохранённый. Ошибки (ApiError) — вызывающему */
  saveProduct: (input: ProductInput, id?: string) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  setInStock: (id: string, inStock: boolean) => Promise<void>;

  saveCategory: (input: CategoryInput, id?: string) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  /** сдвинуть категорию вверх (-1) или вниз (1) внутри своего магазина */
  moveCategory: (id: string, direction: -1 | 1) => Promise<void>;

  saveStore: (id: string, input: StoreInput) => Promise<Store>;
  saveBanner: (input: BannerInput, id?: string) => Promise<Banner>;
  deleteBanner: (id: string) => Promise<void>;
}

function upsert<T extends { id: string }>(list: T[], item: T, prepend = false): T[] {
  if (list.some((x) => x.id === item.id)) return list.map((x) => (x.id === item.id ? item : x));
  return prepend ? [item, ...list] : [...list, item];
}

const EMPTY = { stores: [], categories: [], products: [], banners: [] };

export const useAdminStore = create<AdminData>()((set, get) => ({
  status: 'idle',
  ...EMPTY,

  load: async () => {
    set({ status: 'loading' });
    try {
      const [stores, categories, products, banners] = await Promise.all([
        adminApi<Store[]>('/stores'),
        adminApi<Category[]>('/categories'),
        adminApi<Product[]>('/products'),
        adminApi<Banner[]>('/banners/all'),
      ]);
      // в админке новые товары — сверху
      set({ status: 'ready', stores, categories, products: products.reverse(), banners });
    } catch {
      set({ status: 'error' });
    }
  },
  reset: () => set({ status: 'idle', ...EMPTY }),

  saveProduct: async (input, id) => {
    const product = id
      ? await adminApi<Product>(`/products/${id}`, { method: 'PATCH', body: input })
      : await adminApi<Product>('/products', { method: 'POST', body: input });
    set((s) => ({ products: upsert(s.products, product, true) }));
    return product;
  },
  deleteProduct: async (id) => {
    await adminApi(`/products/${id}`, { method: 'DELETE' });
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
  },
  setInStock: async (id, inStock) => {
    // переключатель срабатывает сразу; не сохранилось — возвращаем как было
    const patch = (value: boolean) =>
      set((s) => ({ products: s.products.map((p) => (p.id === id ? { ...p, inStock: value } : p)) }));
    patch(inStock);
    try {
      await adminApi(`/products/${id}`, { method: 'PATCH', body: { inStock } });
    } catch (e) {
      patch(!inStock);
      throw e;
    }
  },

  saveCategory: async (input, id) => {
    const category = id
      ? await adminApi<Category>(`/categories/${id}`, { method: 'PATCH', body: { name: input.name, icon: input.icon ?? '' } })
      : await adminApi<Category>('/categories', { method: 'POST', body: input });
    set((s) => ({ categories: upsert(s.categories, category) }));
    return category;
  },
  deleteCategory: async (id) => {
    await adminApi(`/categories/${id}`, { method: 'DELETE' });
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
  },
  moveCategory: async (id, direction) => {
    const before = get().categories;
    const moving = before.find((c) => c.id === id);
    if (!moving) return;
    const own = before.filter((c) => c.storeId === moving.storeId);
    const from = own.indexOf(moving);
    const to = from + direction;
    if (to < 0 || to >= own.length) return;
    [own[from], own[to]] = [own[to], own[from]];
    // порядок меняется сразу, сервер подтверждает; ошибка — возвращаем прежний
    const reordered = (list: Category[]) => {
      let i = 0;
      return list.map((c) => (c.storeId === moving.storeId ? own[i++] : c));
    };
    set({ categories: reordered(before) });
    try {
      await adminApi('/categories/order', { method: 'PUT', body: { storeId: moving.storeId, ids: own.map((c) => c.id) } });
    } catch (e) {
      set({ categories: before });
      throw e;
    }
  },

  saveStore: async (id, input) => {
    const store = await adminApi<Store>(`/stores/${id}`, { method: 'PATCH', body: input });
    set((s) => ({ stores: upsert(s.stores, store) }));
    return store;
  },
  saveBanner: async (input, id) => {
    const banner = id
      ? await adminApi<Banner>(`/banners/${id}`, { method: 'PATCH', body: input })
      : await adminApi<Banner>('/banners', { method: 'POST', body: input });
    set((s) => ({ banners: upsert(s.banners, banner) }));
    return banner;
  },
  deleteBanner: async (id) => {
    await adminApi(`/banners/${id}`, { method: 'DELETE' });
    set((s) => ({ banners: s.banners.filter((b) => b.id !== id) }));
  },
}));

/* ---------- Всплывающие уведомления ---------- */

interface ToastState {
  message: string | null;
  show: (message: string) => void;
  hide: () => void;
}

export const useToast = create<ToastState>()((set) => ({
  message: null,
  show: (message) => set({ message }),
  hide: () => set({ message: null }),
}));
