import { useCallback, useEffect, useRef, useState } from 'react';

/** Сколько товаров добавлять за раз. */
export const INFINITE_STEP = 20;

/**
 * Бесконечная прокрутка, как в YouTube: сначала первые 20, при подходе к концу списка — ещё 20.
 * Поставьте `sentinelRef` на пустой блок после списка.
 * Список сбрасывается к первым 20, когда меняются фильтры (меняется `resetKey`).
 */
export function useInfinite<T>(items: T[], resetKey: string, step = INFINITE_STEP) {
  const [count, setCount] = useState(step);
  const [key, setKey] = useState(resetKey);
  // сброс во время рендера, без лишнего кадра со старым числом
  if (key !== resetKey) {
    setKey(resetKey);
    setCount(step);
  }

  const hasMore = count < items.length;
  const [node, setNode] = useState<HTMLElement | null>(null);
  const sentinelRef = useCallback((el: HTMLElement | null) => setNode(el), []);
  const busy = useRef(false);

  useEffect(() => {
    if (!node || !hasMore) return;
    busy.current = false;
    // подгружаем заранее, за ~1,5 экрана до конца — прокрутка не упирается в пустоту
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !busy.current) {
          busy.current = true;
          setCount((c) => c + step);
        }
      },
      { rootMargin: '0px 0px 1200px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // count в зависимостях: после добавления наблюдатель пересоздаётся и снова проверяет,
    // виден ли конец (на большом экране 20 карточек могут не заполнить его)
  }, [node, hasMore, count, step]);

  return { visible: items.slice(0, count), hasMore, sentinelRef };
}
