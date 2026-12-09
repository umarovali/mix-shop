import { Box, Container, Link, Typography } from '@mui/material';
import WhatsApp from '@mui/icons-material/WhatsApp';
import PlaceRounded from '@mui/icons-material/PlaceRounded';
import LanguageRounded from '@mui/icons-material/LanguageRounded';
import CodeRounded from '@mui/icons-material/CodeRounded';
import PhoneRounded from '@mui/icons-material/PhoneRounded';
import NorthEastRounded from '@mui/icons-material/NorthEastRounded';
import { Link as RouterLink } from 'react-router-dom';
import BrandIcon, { BRAND_RED } from './BrandIcon';
import { IS_WHOLESALE } from '../config/mode';
import { SITE_DOMAIN, WHATSAPP_NUMBER } from '../config/site';
import { DEFAULT_COLORS } from '../theme';
import { getStores } from '../store/catalog';

const YEAR = new Date().getFullYear();

/** Разработчик сайта и автор — блок внизу подвала. */
const DEVELOPER = { name: 'bilimnuru.com', url: 'https://bilimnuru.com/' };
const AUTHOR = { name: 'Umarov A', phone: '+996556526202', phoneText: '+996 556 52 62 02' };

/** +996559034034 → +996 559 03 40 34 */
const formatPhone = (digits: string) =>
  `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;

const linkSx = {
  color: 'rgba(255,255,255,.78)',
  textDecoration: 'none',
  transition: 'color .2s',
  '&:hover': { color: '#FFFFFF' },
} as const;

function ColumnTitle({ children }: { children: string }) {
  return (
    <Typography
      component="h2"
      sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,.5)', mb: 1.5 }}
    >
      {children}
    </Typography>
  );
}

/** Подвал: о магазине (текст и для SEO), ссылки на магазины, контакты, разработчик и автор. */
export default function Footer({ bottomGap }: { bottomGap?: { xs?: string | number; md?: string | number } }) {
  return (
    <Box
      component="footer"
      sx={{
        backgroundImage: DEFAULT_COLORS.hero,
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
        pb: bottomGap,
        // фирменная полоса сверху
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: '0 0 auto 0',
          height: 3,
          backgroundImage: DEFAULT_COLORS.gradient,
        },
      }}
    >
      {/* мягкое красное свечение в углу */}
      <Box
        sx={{
          position: 'absolute',
          width: 420,
          height: 420,
          right: -160,
          top: -200,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(227,22,29,.28) 0%, rgba(227,22,29,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', pt: { xs: 4.5, md: 6 }, pb: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 3.5, md: 5 },
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.4fr 1fr 1fr' },
          }}
        >
          {/* О магазине */}
          <Box sx={{ gridColumn: { sm: '1 / -1', md: 'auto' } }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, color: 'inherit', textDecoration: 'none' }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  bgcolor: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 0 0 5px rgba(255,255,255,.08)',
                }}
              >
                <BrandIcon size="76%" />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1, color: '#FF3B42', letterSpacing: '.01em' }}>
                  MIXSHOP
                </Typography>
                <Typography sx={{ fontSize: 10, fontWeight: 600, letterSpacing: '.24em', opacity: 0.6, mt: 0.5 }}>
                  ИНТЕРНЕТ МАГАЗИН
                </Typography>
              </Box>
            </Box>
            <Typography sx={{ mt: 2, maxWidth: 380, fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,.72)' }}>
              Интернет-магазин в Оше: микс товаров для дома, спорта и здоровья.{' '}
              {IS_WHOLESALE ? 'Оптовые цены для магазинов и предпринимателей.' : 'Розница и опт.'} Заказ за пару минут в
              WhatsApp — без регистрации.
            </Typography>
          </Box>

          {/* Магазины */}
          <Box component="nav" aria-label="Магазины">
            <ColumnTitle>Магазины</ColumnTitle>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.25 }}>
              {getStores().map((store) => (
                <li key={store.id}>
                  <Link component={RouterLink} to={`/store/${store.id}`} sx={{ ...linkSx, fontSize: 15, fontWeight: 600 }}>
                    {store.name}
                  </Link>
                  <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,.5)' }}>{store.tagline}</Typography>
                </li>
              ))}
            </Box>
          </Box>

          {/* Контакты */}
          <Box>
            <ColumnTitle>Контакты</ColumnTitle>
            <Box sx={{ display: 'grid', gap: 1.5, fontSize: 15 }}>
              <Link
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ ...linkSx, display: 'inline-flex', alignItems: 'center', gap: 1 }}
              >
                <WhatsApp sx={{ fontSize: 20, color: '#2BD46A' }} />
                {formatPhone(WHATSAPP_NUMBER)}
              </Link>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: 'rgba(255,255,255,.78)' }}>
                <PlaceRounded sx={{ fontSize: 20, color: '#FF3B42' }} />
                г. Ош, Кыргызстан
              </Box>
              <Link component={RouterLink} to="/" sx={{ ...linkSx, display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                <LanguageRounded sx={{ fontSize: 20, color: 'rgba(255,255,255,.6)' }} />
                {SITE_DOMAIN}
              </Link>
            </Box>
          </Box>
        </Box>

        {/* Разработчик и автор */}
        <Box
          sx={{
            mt: { xs: 4, md: 5 },
            p: { xs: 2, sm: 2.5 },
            borderRadius: '20px',
            bgcolor: 'rgba(255,255,255,.05)',
            border: '1px solid rgba(255,255,255,.1)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: { xs: 2, sm: 3 },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: '14px',
                display: 'grid',
                placeItems: 'center',
                backgroundImage: DEFAULT_COLORS.gradient,
                boxShadow: '0 6px 16px rgba(232,20,27,.35)',
              }}
            >
              <CodeRounded />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,.55)' }}>Проект создан компанией</Typography>
              <Link
                href={DEVELOPER.url}
                target="_blank"
                rel="noopener"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  fontWeight: 800,
                  fontSize: 18,
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  '& svg': { transition: 'transform .2s' },
                  '&:hover': { color: '#FF3B42' },
                  '&:hover svg': { transform: 'translate(2px, -2px)' },
                }}
              >
                {DEVELOPER.name}
                <NorthEastRounded sx={{ fontSize: 16 }} />
              </Link>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              pl: { sm: 3 },
              borderLeft: { sm: '1px solid rgba(255,255,255,.12)' },
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,.55)' }}>Автор</Typography>
              <Typography sx={{ fontWeight: 700, fontSize: 16 }}>{AUTHOR.name}</Typography>
            </Box>
            <Link
              href={`tel:${AUTHOR.phone}`}
              aria-label={`Позвонить автору: ${AUTHOR.phoneText}`}
              sx={{
                ml: { xs: 1, sm: 0.5 },
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.75,
                py: 1,
                borderRadius: '999px',
                fontSize: 14,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                color: '#FFFFFF',
                textDecoration: 'none',
                bgcolor: 'rgba(255,255,255,.08)',
                border: '1px solid rgba(255,255,255,.14)',
                transition: 'background-color .2s, border-color .2s',
                '&:hover': { bgcolor: 'rgba(227,22,29,.25)', borderColor: BRAND_RED },
              }}
            >
              <PhoneRounded sx={{ fontSize: 18 }} />
              {AUTHOR.phoneText}
            </Link>
          </Box>
        </Box>

        {/* Права */}
        <Box
          sx={{
            mt: 3,
            pt: 2.5,
            borderTop: '1px solid rgba(255,255,255,.1)',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            gap: 1,
            fontSize: 13,
            color: 'rgba(255,255,255,.55)',
          }}
        >
          <span>© {YEAR} MixShop. Все права защищены.</span>
          <span>г. Ош · {SITE_DOMAIN}</span>
        </Box>
      </Container>
    </Box>
  );
}
