import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { keyframes, type Keyframes } from '@emotion/react';
import { Box, GlobalStyles } from '@mui/material';
import BrandIcon, { BRAND_DARK, BRAND_RED } from './BrandIcon';
import { INTRO_KEYS, type IntroArea } from '../utils/intro';

/**
 * Заставка при входе на сайт: кольца логотипа прорисовываются, въезжают M и S,
 * по буквам появляется MIXSHOP, затем иконка «улетает» на своё место в шапке,
 * а белый фон растворяется — под ним уже главная страница.
 * Работает и в админке: там иконка прилетает в карточку входа или в меню.
 *
 * «Место» иконки — любой видимый элемент с атрибутом data-brand-target (BrandIcon, LogoBadge brand).
 * Пока заставка на экране, такие элементы скрыты, чтобы иконка не двоилась.
 *
 * Показывается один раз за сессию вкладки (новая вкладка — снова покажется).
 * Повторить для проверки: добавить к адресу ?intro
 */

const WORD = 'MIXSHOP';
/** Сколько длится вступление до того, как заставка может уйти (мс). */
const INTRO_MS = 2600;
const INTRO_MS_REDUCED = 700;
/** Не держать заставку дольше этого, даже если каталог ещё грузится. */
const MAX_WAIT_MS = 7000;
const LEAVE_MS = 850;

const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)';
const EASE_IN_OUT = 'cubic-bezier(.65, 0, .35, 1)';
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const draw = keyframes`
  from { stroke-dashoffset: 1; }
  to   { stroke-dashoffset: 0; }
`;
const riseIn = keyframes`
  from { opacity: 0; transform: translateY(70px) scale(.9); }
  to   { opacity: 1; transform: none; }
`;
const slideIn = keyframes`
  from { opacity: 0; transform: translateX(110px); }
  to   { opacity: 1; transform: none; }
`;
const pulse = keyframes`
  0%   { transform: scale(1); }
  45%  { transform: scale(1.07); }
  100% { transform: scale(1); }
`;
const ripple = keyframes`
  from { opacity: .45; transform: scale(.92); }
  to   { opacity: 0;   transform: scale(1.9); }
`;
const shine = keyframes`
  from { transform: translateX(-260%) rotate(20deg); }
  to   { transform: translateX(260%) rotate(20deg); }
`;
const letterIn = keyframes`
  from { opacity: 0; transform: translateY(26px); filter: blur(6px); }
  to   { opacity: 1; transform: none; filter: blur(0); }
`;
const trackIn = keyframes`
  from { opacity: 0; letter-spacing: .9em; }
  to   { opacity: 1; letter-spacing: .32em; }
`;
const lineIn = keyframes`
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
`;
const glow = keyframes`
  from { opacity: 0; transform: scale(.6); }
  to   { opacity: 1; transform: none; }
`;

/** Анимация с удержанием начального кадра до старта (backwards) и конечного после (forwards). */
const anim = (name: Keyframes, dur: number, delay: number, ease = EASE_OUT) => `${name} ${dur}s ${ease} ${delay}s both`;

interface Props {
  /** Сайт или админка — у каждой своя отметка «уже показывали». */
  area: IntroArea;
  /** Каталог загружен (или ошибка) — можно уходить, как только закончится вступление. */
  ready: boolean;
  /** Заставка начала исчезать — пора показывать страницу. */
  onLeave: () => void;
  /** Заставка исчезла полностью. */
  onDone: () => void;
}

export default function IntroSplash({ area, ready, onLeave, onDone }: Props) {
  const [introOver, setIntroOver] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const iconRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const leave = useEffectEvent(() => onLeave());
  const done = useEffectEvent(() => onDone());

  // таймеры вступления и запоминание «уже видели» + запрет прокрутки под заставкой
  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEYS[area], '1');
    } catch {
      /* приватный режим — просто покажем в следующий раз снова */
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = window.setTimeout(() => setIntroOver(true), reduced ? INTRO_MS_REDUCED : INTRO_MS);
    const t2 = window.setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      root.style.overflow = prevOverflow;
    };
  }, [area]);

  const leaving = (introOver && ready) || timedOut || skipped;

  useEffect(() => {
    if (!leaving || started.current) return;
    started.current = true;
    leave();

    // иконка летит на место иконки в шапке / меню (если оно видно на этой странице).
    // Меряем через кадр: страница под заставкой могла только что отрисоваться после leave().
    const icon = iconRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      if (!icon || reduced) return;
      const from = icon.getBoundingClientRect();
      const to = [...document.querySelectorAll('[data-brand-target]')]
        .map((el) => el.getBoundingClientRect())
        .find((r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight);
      const frames: Keyframe[] = to
        ? [
            { transform: 'none' },
            {
              transform: `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${
                to.top + to.height / 2 - (from.top + from.height / 2)
              }px) scale(${to.width / from.width})`,
            },
          ]
        : [
            { transform: 'none', opacity: 1 },
            { transform: 'scale(1.25)', opacity: 0, filter: 'blur(8px)' },
          ];
      icon.animate(frames, { duration: LEAVE_MS - 50, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
    });
    // таймер не снимается в cleanup: уход уже начат и должен закончиться
    window.setTimeout(() => done(), reduced ? 350 : LEAVE_MS);
  }, [leaving]);

  return (
    <Box
      role="presentation"
      onClick={() => setSkipped(true)}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'grid',
        placeItems: 'center',
        pointerEvents: leaving ? 'none' : 'auto',
        cursor: 'default',
        userSelect: 'none',
      }}
    >
      {/* «места» иконки скрыты, пока на экране заставка */}
      <GlobalStyles styles={{ '[data-brand-target]': { opacity: 0 } }} />
      {/* белый фон — при уходе растворяется, открывая страницу */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          bgcolor: '#FFFFFF',
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(227,22,29,.08) 0%, rgba(227,22,29,0) 45%), radial-gradient(circle at 50% 120%, rgba(35,31,32,.06) 0%, rgba(35,31,32,0) 55%)',
          transition: `opacity ${(LEAVE_MS - 150) / 1000}s ease .12s`,
          opacity: leaving ? 0 : 1,
        }}
      />

      <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', mt: -4 }}>
        {/* иконка */}
        <Box sx={{ position: 'relative', width: { xs: 168, sm: 200 }, height: { xs: 168, sm: 200 } }}>
          {/* мягкое свечение и «волны» от иконки — гаснут первыми при уходе.
              opacity на обёртке: у самих элементов анимация с fill-mode, она перебила бы стиль */}
          <Box sx={{ position: 'absolute', inset: 0, transition: 'opacity .25s', opacity: leaving ? 0 : 1 }}>
            <Box
              sx={{
                position: 'absolute',
                inset: '-30%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(227,22,29,.1) 0%, rgba(227,22,29,0) 62%)',
                animation: anim(glow, 1.4, 0.1),
                [NO_MOTION]: { animation: 'none' },
              }}
            />
            {[0, 0.28].map((d) => (
              <Box
                key={d}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  border: `2px solid ${BRAND_RED}`,
                  opacity: 0,
                  // forwards, а не both: до старта волна должна быть невидимой (opacity 0 из стиля)
                  animation: `${ripple} 1.3s cubic-bezier(.2,.6,.3,1) ${1.3 + d}s forwards`,
                  [NO_MOTION]: { animation: 'none' },
                }}
              />
            ))}
          </Box>

          <Box ref={iconRef} sx={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
            <Box
              sx={{
                width: '100%',
                height: '100%',
                animation: anim(pulse, 0.6, 1.28, EASE_IN_OUT),
                '& .ms-ring': { strokeDasharray: 1, strokeDashoffset: 1 },
                '& .ms-ring-red, & .ms-ring-dark': { animation: anim(draw, 1.05, 0.15, EASE_IN_OUT) },
                '& .ms-ring-red-in, & .ms-ring-dark-in': { animation: anim(draw, 0.95, 0.38, EASE_IN_OUT) },
                '& .ms-m, & .ms-s': { transformBox: 'fill-box', transformOrigin: 'center' },
                '& .ms-m': { animation: anim(riseIn, 0.65, 0.7) },
                '& .ms-s': { animation: anim(slideIn, 0.65, 0.82) },
                [NO_MOTION]: {
                  animation: 'none',
                  '& .ms-ring': { strokeDasharray: 'none', strokeDashoffset: 0 },
                  '& .ms-ring, & .ms-m, & .ms-s': { animation: 'none' },
                },
              }}
            >
              <BrandIcon size="100%" />
            </Box>
            {/* блик, пробегающий по иконке */}
            <Box
              sx={{
                position: 'absolute',
                inset: '3%',
                borderRadius: '50%',
                overflow: 'hidden',
                pointerEvents: 'none',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: '-20%',
                  bottom: '-20%',
                  width: '38%',
                  left: '31%',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.75) 50%, rgba(255,255,255,0) 100%)',
                  animation: anim(shine, 1.1, 1.4, 'ease-in-out'),
                },
                [NO_MOTION]: { display: 'none' },
              }}
            />
          </Box>
        </Box>

        {/* надпись — при уходе гаснет, иконка улетает одна */}
        <Box
          sx={{
            mt: { xs: 3, sm: 3.5 },
            textAlign: 'center',
            transition: 'opacity .3s ease, transform .4s ease',
            opacity: leaving ? 0 : 1,
            transform: leaving ? 'translateY(12px)' : 'none',
          }}
        >
          <Box
            aria-label="MixShop"
            sx={{
              display: 'flex',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: { xs: 40, sm: 52 },
              lineHeight: 1,
              letterSpacing: '.02em',
              color: BRAND_RED,
            }}
          >
            {WORD.split('').map((ch, i) => (
              <Box
                component="span"
                key={i}
                aria-hidden
                sx={{
                  display: 'inline-block',
                  animation: anim(letterIn, 0.55, 1.2 + i * 0.06),
                  [NO_MOTION]: { animation: 'none' },
                }}
              >
                {ch}
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              mt: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              color: BRAND_DARK,
            }}
          >
            {['right', 'left'].map((origin, i) => (
              <Box
                key={origin}
                sx={{
                  order: i === 0 ? 0 : 2,
                  width: { xs: 22, sm: 32 },
                  height: 2,
                  borderRadius: 1,
                  bgcolor: BRAND_RED,
                  transformOrigin: origin,
                  animation: anim(lineIn, 0.6, 1.95),
                  [NO_MOTION]: { animation: 'none' },
                }}
              />
            ))}
            <Box
              sx={{
                order: 1,
                fontSize: { xs: 11, sm: 13 },
                fontWeight: 600,
                letterSpacing: '.32em',
                // компенсируем хвостовой letter-spacing, чтобы текст стоял ровно по центру
                mr: '-.32em',
                whiteSpace: 'nowrap',
                animation: anim(trackIn, 0.9, 1.7),
                [NO_MOTION]: { animation: 'none' },
              }}
            >
              ИНТЕРНЕТ МАГАЗИН
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
