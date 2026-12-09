import { useEffect, useMemo, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router-dom';
import { enter, fadeIn } from '../utils/animations';
import { Box, Button, CircularProgress, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import CloudOffRounded from '@mui/icons-material/CloudOffRounded';
import ScrollbarStyles from './ScrollbarStyles';
import Header from './Header';
import Footer from './Footer';
import IntroSplash from './IntroSplash';
import { shouldPlayIntro } from '../utils/intro';
import ScrollTopButton from './ScrollTopButton';
import { HEADER_HEIGHT } from '../config/layout';
import { createAppTheme } from '../theme';
import { getStore, useCatalog } from '../store/catalog';

/**
 * Общий каркас. Внутри магазина тема перекрашивается в его фирменные цвета.
 * Каталог грузится с сервера один раз; пока он не загружен, страницы не показываются.
 */
export default function Layout() {
  const location = useLocation();
  const match = useMatch('/store/:storeId/*');
  // на странице товара у телефона снизу панель «В корзину» — кнопка «Наверх» встаёт над ней
  const onProductPage = !!useMatch('/store/:storeId/product/:productId');
  const status = useCatalog((s) => s.status);
  const load = useCatalog((s) => s.load);
  const store = status === 'ready' ? getStore(match?.params.storeId) : undefined;
  const theme = useMemo(() => createAppTheme(store?.colors), [store]);
  // заставка с логотипом при входе: play — идёт вступление, leave — заставка растворяется, off — нет
  const [intro, setIntro] = useState<'play' | 'leave' | 'off'>(() => (shouldPlayIntro('shop') ? 'play' : 'off'));

  useEffect(() => {
    if (status === 'idle') void load();
  }, [status, load]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ScrollbarStyles />
      <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
        <Header store={store} />
        {/* место под закреплённую шапку */}
        <Box sx={{ height: HEADER_HEIGHT, flexShrink: 0 }} />
        {intro === 'play' ? (
          // пока идёт вступление, страница не рисуется — её анимации появления начнутся вместе с уходом заставки
          <Box component="main" sx={{ flex: 1 }} />
        ) : status === 'ready' ? (
          // key по адресу — при переходе между страницами новая страница плавно проявляется
          <Box component="main" key={location.pathname} sx={{ flex: 1, pb: { xs: 4, md: 6 }, ...enter(0, fadeIn, 0.35) }}>
            <Outlet />
          </Box>
        ) : (
          <Box component="main" sx={{ flex: 1, display: 'grid', placeItems: 'center', p: 3 }}>
            {status === 'error' ? (
              <Box sx={{ textAlign: 'center', maxWidth: 360, ...enter(0) }}>
                <CloudOffRounded sx={{ fontSize: 56, color: 'text.disabled' }} />
                <Typography sx={{ fontWeight: 700, fontSize: 20, mt: 1.5 }}>Не удалось загрузить каталог</Typography>
                <Typography sx={{ color: 'text.secondary', mt: 0.5, mb: 2.5 }}>
                  Проверьте интернет и попробуйте ещё раз
                </Typography>
                <Button variant="contained" onClick={() => void load()}>
                  Повторить
                </Button>
              </Box>
            ) : (
              // индикатор появляется с задержкой — при быстрой загрузке не мелькает
              <CircularProgress
                aria-label="Загрузка каталога"
                sx={{ animation: `${fadeIn} .3s ease .4s backwards` }}
              />
            )}
          </Box>
        )}
        {status === 'ready' && intro !== 'play' && (
          // на странице товара у телефона снизу закреплена панель «В корзину» — подвал не прячется под ней
          <Footer bottomGap={onProductPage ? { xs: 'calc(80px + env(safe-area-inset-bottom))', md: 0 } : undefined} />
        )}
      </Box>
      <ScrollTopButton
        bottom={{
          xs: onProductPage ? 'calc(88px + env(safe-area-inset-bottom))' : 'calc(20px + env(safe-area-inset-bottom))',
          md: 28,
        }}
      />
      <ScrollRestoration />
      {intro !== 'off' && (
        <IntroSplash
          area="shop"
          ready={status === 'ready' || status === 'error'}
          onLeave={() => setIntro('leave')}
          onDone={() => setIntro('off')}
        />
      )}
    </ThemeProvider>
  );
}
