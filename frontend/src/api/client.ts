/**
 * Запросы к бэкенду. Адрес — тот же, что у сайта (/api), его перенаправляет прокси:
 * при разработке — Vite (vite.config.ts), на хостинге — правила прокси.
 */
const BASE = '/api';

/** Ошибка API с понятным текстом для человека. */
export class ApiError extends Error {
  readonly status: number;
  /** ошибки по полям: { retailPrice: 'Укажите цену' } */
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** multipart (загрузка файлов) */
  form?: FormData;
  token?: string | null;
  signal?: AbortSignal;
}

/**
 * Сервер отвечает { message: string | string[] }. Строки вида «retailPrice: Укажите цену» раскладываем по полям.
 */
function parseError(status: number, data: unknown): ApiError {
  const raw = (data as { message?: unknown } | null)?.message;
  const messages = Array.isArray(raw) ? raw.map(String) : typeof raw === 'string' ? [raw] : [];
  const fields: Record<string, string> = {};
  const plain: string[] = [];
  for (const m of messages) {
    const match = m.match(/^([\w.]+): (.+)$/);
    if (match) fields[match[1].split('.')[0]] ??= match[2];
    else plain.push(m);
  }
  const text =
    plain[0] ??
    Object.values(fields)[0] ??
    (status === 0
      ? 'Нет связи с сервером. Проверьте интернет'
      : status === 429
        ? 'Слишком много попыток. Подождите минуту'
        : status >= 500
          ? 'Ошибка на сервере. Попробуйте ещё раз'
          : 'Не получилось выполнить запрос');
  return new ApiError(status, text, fields);
}

export async function api<T>(path: string, { method = 'GET', body, form, token, signal }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw parseError(0, null);
  }

  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw parseError(res.status, data);
  return data as T;
}

/** Текст ошибки для уведомления. */
export function errorText(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Что-то пошло не так. Попробуйте ещё раз';
}
