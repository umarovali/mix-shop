import { Box, Typography } from '@mui/material';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';

interface Props {
  image: string;
  title: string;
  subtitle: string;
  /** показать кнопку «Смотреть» (у баннера есть ссылка) */
  withButton: boolean;
  /** цвет текста кнопки — фирменный цвет магазина */
  accent: string;
  /** уменьшенный вид — для списка в админке */
  compact?: boolean;
}

/**
 * Картинка баннера с текстом поверх: заголовок, подзаголовок и кнопка.
 * Слева — затемнение, чтобы белый текст читался на любой фотографии.
 * Один и тот же вид на сайте и в админке (превью).
 */
export default function BannerArt({ image, title, subtitle, withButton, accent, compact }: Props) {
  const hasText = !!(title || subtitle);
  const size = (phone: number, desktop: number) => (compact ? { xs: phone * 0.8, md: phone } : { xs: phone, sm: (phone + desktop) / 2, md: desktop });

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', bgcolor: '#E9E9EF' }}>
      {image && (
        <Box
          component="img"
          src={image}
          alt={title}
          draggable={false}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      {hasText && (
        <>
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(14,14,20,.78) 0%, rgba(14,14,20,.5) 38%, rgba(14,14,20,0) 72%), linear-gradient(0deg, rgba(14,14,20,.35) 0%, rgba(14,14,20,0) 45%)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'flex-start',
              gap: compact ? 0.5 : { xs: 0.75, md: 1.25 },
              p: compact ? 1.5 : { xs: 2, sm: 3, md: 5 },
              pr: compact ? '35%' : { xs: '30%', md: '45%' },
              color: '#FFFFFF',
            }}
          >
            {title && (
              <Typography
                component="p"
                sx={{
                  fontWeight: 800,
                  fontSize: size(18, 40),
                  lineHeight: 1.12,
                  letterSpacing: '-.01em',
                  textShadow: '0 2px 12px rgba(0,0,0,.25)',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography
                component="p"
                sx={{
                  fontSize: size(12, 17),
                  lineHeight: 1.35,
                  opacity: 0.9,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {subtitle}
              </Typography>
            )}
            {withButton && (
              <Box
                sx={{
                  mt: compact ? 0.25 : { xs: 0.5, md: 1.5 },
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: compact ? 1.25 : { xs: 1.5, md: 2.25 },
                  py: compact ? 0.4 : { xs: 0.6, md: 1 },
                  borderRadius: '999px',
                  bgcolor: '#FFFFFF',
                  color: accent,
                  fontWeight: 700,
                  fontSize: size(12, 15),
                  boxShadow: '0 6px 16px rgba(0,0,0,.18)',
                  transition: 'transform .2s',
                  '.banner-link:hover &': { transform: 'translateX(3px)' },
                }}
              >
                Смотреть
                <ArrowForwardRounded sx={{ fontSize: '1.1em' }} />
              </Box>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
