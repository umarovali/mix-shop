import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, ScrollRestoration } from 'react-router-dom';
import { Box, Button, CircularProgress, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import CloudOffRounded from '@mui/icons-material/CloudOffRounded';
import { createAppTheme } from '../theme';
import ScrollbarStyles from '../components/ScrollbarStyles';
import IntroSplash from '../components/IntroSplash';
import { shouldPlayIntro } from '../utils/intro';
import { pageTitle, usePageMeta } from '../utils/seo';
import { fadeIn } from '../utils/animations';
import { useAdminAuth, useAdminStore } from './store';
import { ADMIN } from './utils';
import AdminShell from './components/AdminShell';
import LoginPage from './pages/LoginPage';
import ProductsPage from './pages/ProductsPage';
import ProductEditPage from './pages/ProductEditPage';
import CategoriesPage from './pages/CategoriesPage';
import StoresPage from './pages/StoresPage';
import StoreEditPage from './pages/StoreEditPage';
import ProfilePage from './pages/ProfilePage';

/**
 * Админка: /admin/*. Грузится отдельным файлом только при заходе сюда — покупателям не мешает.
 * Один пользователь — суперадмин. Других админов и ролей пока нет.
 * Заказов здесь нет: они уходят покупателем сообщением в WhatsApp, дальше магазин работает сам.
 */
export function Component() {
  const theme = useMemo(() => createAppTheme(), []);
  const token = useAdminAuth((s) => s.token);
  // админку поисковики не индексируют
  usePageMeta({ title: pageTitle('Панель управления'), noindex: true });
  const status = useAdminStore((s) => s.status);
  // та же заставка с логотипом, что и на сайте; страница под ней рисуется сразу,
  // чтобы иконке было куда прилететь (карточка входа или меню)
  const [intro, setIntro] = useState(() => shouldPlayIntro('admin'));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ScrollbarStyles />
      {token ? <AdminData /> : <LoginPage />}
      <ScrollRestoration />
      {intro && (
        <IntroSplash
          area="admin"
          ready={!token || status === 'ready' || status === 'error'}
          onLeave={() => {}}
          onDone={() => setIntro(false)}
        />
      )}
    </ThemeProvider>
  );
}

/** После входа загружаем всё сразу: товары, категории, магазины, баннеры. */
function AdminData() {
  const status = useAdminStore((s) => s.status);
  const load = useAdminStore((s) => s.load);

  useEffect(() => {
    if (status === 'idle') void load();
  }, [status, load]);

  if (status !== 'ready') {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 3 }}>
        {status === 'error' ? (
          <Box sx={{ textAlign: 'center', maxWidth: 360 }}>
            <CloudOffRounded sx={{ fontSize: 56, color: 'text.disabled' }} />
            <Typography sx={{ fontWeight: 700, fontSize: 20, mt: 1.5 }}>Не удалось загрузить данные</Typography>
            <Typography sx={{ color: 'text.secondary', mt: 0.5, mb: 2.5 }}>
              Проверьте интернет. Если не помогает — сервер может быть выключен
            </Typography>
            <Button variant="contained" onClick={() => void load()}>
              Повторить
            </Button>
          </Box>
        ) : (
          <CircularProgress aria-label="Загрузка" sx={{ animation: `${fadeIn} .3s ease .4s backwards` }} />
        )}
      </Box>
    );
  }

  return (
    <Routes>
      <Route element={<AdminShell />}>
        <Route index element={<Navigate to={`${ADMIN}/products`} replace />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/new" element={<ProductEditPage />} />
        <Route path="products/:productId" element={<ProductEditPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="stores" element={<StoresPage />} />
        <Route path="stores/:storeId" element={<StoreEditPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to={`${ADMIN}/products`} replace />} />
      </Route>
    </Routes>
  );
}
