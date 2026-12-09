import { AppBar, Badge, Box, Chip, Container, IconButton, Toolbar, Typography } from '@mui/material';
import ArrowBackIosNewRounded from '@mui/icons-material/ArrowBackIosNewRounded';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { IS_WHOLESALE } from '../config/mode';
import { HEADER_HEIGHT } from '../config/layout';
import { DEFAULT_COLORS } from '../theme';
import { popOnce } from '../utils/animations';
import { useCartCount } from '../store/cart';
import BrandIcon, { BRAND_RED } from './BrandIcon';
import type { Store } from '../types';

/** Куда вести «Назад», если пользователь открыл страницу по прямой ссылке. */
function parentPath(pathname: string): string {
  const product = pathname.match(/^\/store\/([^/]+)\/product\//);
  if (product) return `/store/${product[1]}`;
  return '/';
}

interface Props {
  store?: Store;
}

export default function Header({ store }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const count = useCartCount();
  const isHome = location.pathname === '/';

  const goBack = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate(parentPath(location.pathname));
  };

  return (
    <AppBar
      // fixed: шапка всегда на экране при прокрутке; место под неё оставляет Layout
      position="fixed"
      color="inherit"
      elevation={0}
      sx={{
        bgcolor: 'rgba(255,255,255,.9)',
        backdropFilter: 'saturate(180%) blur(12px)',
        boxShadow: '0 1px 0 rgba(20,20,43,.06)',
        // фирменная полоса под шапкой
        '&::after': {
          content: '""',
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          backgroundImage: (store ?? { colors: DEFAULT_COLORS }).colors.gradient,
        },
      }}
    >
      <Container maxWidth="lg" disableGutters>
        <Toolbar disableGutters sx={{ gap: 1, px: { xs: 1, sm: 2 }, minHeight: HEADER_HEIGHT }}>
          {!isHome && (
            <IconButton onClick={goBack} aria-label="Назад">
              <ArrowBackIosNewRounded fontSize="small" />
            </IconButton>
          )}

          <Box
            component={RouterLink}
            to={store ? `/store/${store.id}` : '/'}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              flex: 1,
              minWidth: 0,
              color: 'inherit',
              textDecoration: 'none',
              pl: isHome ? 1 : 0,
            }}
          >
            {store ? (
              <>
                <Box
                  component="img"
                  src={store.icon}
                  alt=""
                  sx={{ width: 40, height: 40, objectFit: 'contain', flexShrink: 0 }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {store.name}
                  </Typography>
                  <Typography noWrap variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                    {store.tagline}
                  </Typography>
                </Box>
              </>
            ) : (
              <>
                {/* data-brand-target: сюда прилетает иконка из заставки */}
                <BrandIcon size={{ xs: 40, sm: 44 }} data-brand-target="" />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    noWrap
                    sx={{ fontWeight: 800, fontSize: { xs: 19, sm: 21 }, lineHeight: 1.05, color: BRAND_RED, letterSpacing: '.01em' }}
                  >
                    MIXSHOP
                  </Typography>
                  <Typography
                    noWrap
                    sx={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '.24em', color: 'text.secondary', mt: 0.25 }}
                  >
                    ИНТЕРНЕТ МАГАЗИН
                  </Typography>
                </Box>
              </>
            )}
          </Box>

          {IS_WHOLESALE && (
            <Chip
              label="ОПТ"
              size="small"
              sx={{
                fontWeight: 800,
                letterSpacing: '.06em',
                color: '#FFFFFF',
                backgroundImage: (store ?? { colors: DEFAULT_COLORS }).colors.gradient,
              }}
            />
          )}

          <IconButton component={RouterLink} to="/cart" aria-label={`Корзина, позиций: ${count}`}>
            {/* key={count}: при изменении количества значок слегка «прыгает» */}
            <Badge key={count} badgeContent={count} color="primary" sx={count > 0 ? popOnce : undefined}>
              <ShoppingCartOutlined />
            </Badge>
          </IconButton>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
