import { useEffect } from 'react';

/**
 * SEO для одностраничного сайта: на каждой странице свои заголовок, описание,
 * канонический адрес и превью для соцсетей. Google и Яндекс выполняют JS и видят эти теги.
 * Базовые теги (для ботов без JS) лежат в index.html.
 */

export const CITY = 'Ош';
const DEFAULT_IMAGE = '/og-image.png';

interface PageMeta {
  title: string;
  description?: string;
  /** картинка для превью ссылки (путь на сайте или полный адрес) */
  image?: string;
  /** не индексировать: корзина, поиск, 404, админка */
  noindex?: boolean;
  /** структурированные данные schema.org (JSON-LD) */
  jsonLd?: object;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

export const absoluteUrl = (path: string) => new URL(path, window.location.origin).href;

/** Обрезает текст до длины, удобной для описания в поиске (~160 символов). */
export function clip(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(' ', max - 1) > 80 ? clean.lastIndexOf(' ', max - 1) : max - 1) + '…';
}

export function usePageMeta({ title, description, image, noindex, jsonLd }: PageMeta) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = title;
    // адрес без ?параметров — один канонический адрес на страницу (опт — свой поддомен)
    const url = absoluteUrl(window.location.pathname);
    setCanonical(url);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', absoluteUrl(image ?? DEFAULT_IMAGE));
    setMeta('name', 'twitter:title', title);
    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
      setMeta('name', 'twitter:description', description);
    }

    if (!ld) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.page = '';
    script.textContent = ld;
    document.head.appendChild(script);
    return () => script.remove();
    // jsonLd сравнивается строкой: объект новый на каждый рендер
  }, [title, description, image, noindex, ld]);
}

const BRAND = 'MixShop';

/** «Заголовок | MixShop» */
export const pageTitle = (text: string) => `${text} | ${BRAND}`;

export const NOT_FOUND_META: PageMeta = { title: pageTitle('Страница не найдена'), noindex: true };
