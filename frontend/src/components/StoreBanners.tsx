import { useEffect, useRef, useState } from 'react';
import { Box, ButtonBase, Container } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { enter } from '../utils/animations';
import BannerArt from './BannerArt';
import type { Banner, Store } from '../types';
import { getBanners } from '../store/catalog';

const AUTOPLAY_MS = 5000;

/**
 * Рекламные баннеры магазина под его шапкой. Листаются пальцем, сами — раз в 5 секунд.
 * Нет активных баннеров — блок не показывается.
 */
export default function StoreBanners({ store }: { store: Store }) {
  const banners = getBanners().filter((b) => b.storeId === store.id && b.active);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  // автопрокрутка; на время касания/наведения — пауза
  useEffect(() => {
    if (banners.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el) return;
      const current = Math.round(el.scrollLeft / el.clientWidth);
      goTo((current + 1) % banners.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [banners.length, paused]);

  if (!banners.length) return null;

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 3 }, ...enter(0.1) }}>
      <Box
        sx={{ position: 'relative', borderRadius: { xs: '18px', md: '24px' }, overflow: 'hidden', boxShadow: '0 8px 24px rgba(20,20,43,.12)' }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <Box
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          sx={{
            display: 'flex',
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {banners.map((b) => (
            <Slide key={b.id} banner={b} accent={store.colors.primary} />
          ))}
        </Box>

        {/* точки — скромные: без подложки, лёгкая тень для читаемости на светлом фото */}
        {banners.length > 1 && (
          <Box
            sx={{
              position: 'absolute',
              right: { xs: 14, md: 22 },
              bottom: { xs: 10, md: 16 },
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            {banners.map((b, i) => (
              <ButtonBase
                key={b.id}
                aria-label={`Баннер ${i + 1}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: '#FFFFFF',
                  opacity: i === index ? 1 : 0.45,
                  transform: i === index ? 'scale(1.15)' : 'none',
                  boxShadow: '0 0 0 1px rgba(0,0,0,.08), 0 1px 3px rgba(0,0,0,.3)',
                  transition: 'opacity .3s, transform .3s',
                  // зона нажатия больше самой точки
                  '&::after': { content: '""', position: 'absolute', inset: -8 },
                }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Container>
  );
}

function Slide({ banner, accent }: { banner: Banner; accent: string }) {
  const art = (
    <BannerArt
      image={banner.image}
      title={banner.title}
      subtitle={banner.subtitle}
      withButton={!!banner.link}
      accent={accent}
    />
  );
  // телефон — повыше, чтобы поместился текст; компьютер — широкий 8:3 (картинка 1600 × 600)
  const sx = {
    flex: '0 0 100%',
    scrollSnapAlign: 'start',
    aspectRatio: { xs: '2 / 1', md: '8 / 3' },
    display: 'block',
    color: 'inherit',
    textDecoration: 'none',
  } as const;

  if (!banner.link) return <Box sx={sx}>{art}</Box>;
  // свои страницы — без перезагрузки, внешние ссылки — в новой вкладке
  return banner.link.startsWith('/') ? (
    <Box component={RouterLink} to={banner.link} className="banner-link" sx={sx}>
      {art}
    </Box>
  ) : (
    <Box component="a" href={banner.link} target="_blank" rel="noopener" className="banner-link" sx={sx}>
      {art}
    </Box>
  );
}
