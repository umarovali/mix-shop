import { useEffect, useState } from 'react';
import { Fab, Zoom } from '@mui/material';
import type { ResponsiveStyleValue } from '@mui/system';
import { alpha } from '@mui/material/styles';
import KeyboardArrowUpRounded from '@mui/icons-material/KeyboardArrowUpRounded';

/**
 * Кнопка «Наверх»: появляется, когда пролистали больше полутора экранов, плавно возвращает к началу.
 * bottom — отступ снизу: на телефоне выше нижнего меню или панели «В корзину».
 */
export default function ScrollTopButton({ bottom }: { bottom: ResponsiveStyleValue<number | string> }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.5);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <Zoom in={show}>
      <Fab
        size="medium"
        aria-label="Наверх"
        onClick={toTop}
        sx={(t) => ({
          position: 'fixed',
          right: { xs: 16, md: 28 },
          bottom,
          zIndex: t.zIndex.appBar - 1,
          bgcolor: 'rgba(255,255,255,.94)',
          backdropFilter: 'blur(10px)',
          color: 'primary.main',
          border: `1px solid ${alpha(t.palette.primary.main, 0.12)}`,
          boxShadow: `0 6px 18px ${alpha('#14142B', 0.16)}`,
          '&:hover': { bgcolor: '#FFFFFF', boxShadow: `0 8px 24px ${alpha(t.palette.primary.main, 0.28)}` },
          '& svg': { fontSize: 28 },
        })}
      >
        <KeyboardArrowUpRounded />
      </Fab>
    </Zoom>
  );
}
