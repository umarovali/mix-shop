/** Ключи в sessionStorage: заставку уже показали в этой вкладке (у сайта и админки — свои). */
export const INTRO_KEYS = {
  shop: 'mixshop:intro-seen',
  admin: 'mixshop:admin-intro-seen',
} as const;

export type IntroArea = keyof typeof INTRO_KEYS;

/**
 * Показывать ли заставку с логотипом: один раз за сессию вкладки.
 * Для проверки можно добавить к адресу ?intro — покажется всегда.
 */
export function shouldPlayIntro(area: IntroArea): boolean {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).has('intro')) return true;
  try {
    return !sessionStorage.getItem(INTRO_KEYS[area]);
  } catch {
    return true;
  }
}
