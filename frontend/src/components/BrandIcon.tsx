import { useId } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';

export const BRAND_RED = '#E3161D';
export const BRAND_DARK = '#231F20';

interface Props {
  /** px, CSS-размер ('84%') или размеры по ширине экрана: { xs: 36, sm: 40 } */
  size: number | string | { xs?: number; sm?: number; md?: number; lg?: number };
  sx?: SxProps<Theme>;
}

/**
 * Иконка MixShop «MS в кольце» — встроенный SVG (тот же, что public/logos/mixshop-icon.svg).
 * У частей есть классы (ms-ring-red, ms-m, ms-s …) — по ним заставка анимирует иконку.
 * У колец pathLength=1, чтобы «прорисовку» можно было задать через stroke-dashoffset 1 → 0.
 */
export default function BrandIcon({ size, sx, ...rest }: Props & Record<`data-${string}`, string>) {
  // id для clipPath должны быть уникальными — иконка может стоять на странице несколько раз
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const keep = `ms-keep-${uid}`;
  const cut = `ms-cut-${uid}`;

  return (
    <Box
      component="svg"
      viewBox="50 50 900 900"
      role="img"
      aria-label="MixShop"
      sx={[{ width: size, height: size, display: 'block', flexShrink: 0, overflow: 'visible' }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      <defs>
        <clipPath id={keep}>
          <path d="M0 0H1000V500H266L206 1000H0Z" />
        </clipPath>
        <clipPath id={cut}>
          <path d="M347 0H1000V1000H224Z" />
        </clipPath>
      </defs>
      <g fill="none">
        <g clipPath={`url(#${keep})`}>
          <path
            className="ms-ring ms-ring-red"
            pathLength={1}
            d="M354.6 899.4A425 425 0 1 1 885.2 320.4"
            stroke={BRAND_RED}
            strokeWidth={34}
          />
        </g>
        <path
          className="ms-ring ms-ring-red-in"
          pathLength={1}
          d="M165.7 693A386 386 0 1 1 840.8 318.8"
          stroke={BRAND_RED}
          strokeWidth={12}
        />
        <g clipPath={`url(#${cut})`}>
          <path
            className="ms-ring ms-ring-dark"
            pathLength={1}
            d="M908.3 375.2A427 427 0 0 1 130.2 713.5"
            stroke={BRAND_DARK}
            strokeWidth={38}
          />
          <path
            className="ms-ring ms-ring-dark-in"
            pathLength={1}
            d="M872.8 400.1A386 386 0 0 1 165.7 693"
            stroke={BRAND_DARK}
            strokeWidth={12}
          />
        </g>
        <path
          className="ms-s"
          d="M904 376H612Q560 376 560 428V438Q560 490 612 490H724Q776 490 776 542V552Q776 604 724 604H528"
          stroke={BRAND_DARK}
          strokeWidth={64}
        />
      </g>
      <path
        className="ms-m"
        d="M226 832L158 690L195 392Q200 338 250 338L262 338Q292 338 306 366L372 498L438 366Q452 338 482 338L488 338Q520 338 521 380L528 635L452 635L446 478L402 590L352 590L270 470Z"
        fill={BRAND_RED}
      />
    </Box>
  );
}
