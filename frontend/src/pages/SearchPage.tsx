import { useParams } from 'react-router-dom';
import StoreCatalog from '../components/StoreCatalog';
import NotFoundPage from './NotFoundPage';
import { getStore } from '../store/catalog';
import { NOT_FOUND_META, pageTitle, usePageMeta } from '../utils/seo';

/** Отдельная страница поиска: поле в фокусе, фильтры, выбранные фильтры чипами, результаты. */
export default function SearchPage() {
  const store = getStore(useParams().storeId);
  // результаты поиска не индексируем — это дубли каталога
  usePageMeta(store ? { title: pageTitle(`Поиск — ${store.name}`), noindex: true } : NOT_FOUND_META);
  if (!store) return <NotFoundPage />;
  return <StoreCatalog store={store} variant="search" />;
}
