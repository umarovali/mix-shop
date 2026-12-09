import {
  AppBar,
  Box,
  ButtonBase,
  Container,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { SvgIconComponent } from '@mui/icons-material';
import Inventory2Rounded from '@mui/icons-material/Inventory2Rounded';
import CategoryRounded from '@mui/icons-material/CategoryRounded';
import StorefrontRounded from '@mui/icons-material/StorefrontRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import LogoBadge from '../../components/LogoBadge';
import ScrollTopButton from '../../components/ScrollTopButton';
import { DEFAULT_COLORS } from '../../theme';
import { enter, fadeIn } from '../../utils/animations';
import { useAdminAuth, useToast } from '../store';
import { ADMIN } from '../utils';

/** Компьютер: тёмное боковое меню. */
export const SIDEBAR_WIDTH = 248;
/** Планшет: узкая светлая панель с иконками. */
export const RAIL_WIDTH = 88;
/** Телефон: место под плавающее нижнее меню — под него отступают «липкие» панели и уведомления. */
export const BOTTOM_NAV = 'calc(84px + env(safe-area-inset-bottom))';

const NAV: { to: string; label: string; icon: SvgIconComponent }[] = [
  { to: `${ADMIN}/products`, label: 'Товары', icon: Inventory2Rounded },
  { to: `${ADMIN}/categories`, label: 'Категории', icon: CategoryRounded },
  { to: `${ADMIN}/stores`, label: 'Магазины', icon: StorefrontRounded },
  { to: `${ADMIN}/profile`, label: 'Профиль', icon: PersonRounded },
];

const RED = DEFAULT_COLORS.primary;

/** Кнопки «Открыть сайт» и «Выйти» на тёмной панели планшета. */
const RAIL_ICON = { color: 'rgba(255,255,255,.6)', '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,.08)' } };

function Brand({ light }: { light?: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <LogoBadge size={light ? 42 : 36} />
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800, fontSize: light ? 17 : 15, lineHeight: 1.15 }}>MixShop</Typography>
        <Typography sx={{ fontSize: 12, opacity: light ? 0.65 : 1, color: light ? 'inherit' : 'text.secondary' }}>
          Панель управления
        </Typography>
      </Box>
    </Box>
  );
}

/**
 * Пункт меню «иконка в таблетке + подпись».
 * dark — тёмная панель планшета (как меню компьютера), light — светлое нижнее меню телефона.
 * Активный пункт в обоих: красная таблетка со свечением и белой иконкой.
 */
function PillItem({
  to,
  label,
  icon: Icon,
  active,
  tone,
}: {
  to: string;
  label: string;
  icon: SvgIconComponent;
  active: boolean;
  tone: 'dark' | 'light';
}) {
  const dark = tone === 'dark';
  const idle = dark ? 'rgba(255,255,255,.6)' : '#8E8E9A';
  return (
    <ButtonBase
      component={RouterLink}
      to={to}
      aria-current={active ? 'page' : undefined}
      sx={{
        flexDirection: 'column',
        gap: 0.5,
        py: 0.75,
        borderRadius: '14px',
        color: active ? (dark ? '#FFFFFF' : RED) : idle,
        transition: 'color .2s',
        '&:hover': { color: active ? undefined : dark ? '#FFFFFF' : 'text.primary' },
        '&:active .pill': { transform: 'scale(.9)' },
      }}
    >
      <Box
        className="pill"
        sx={{
          width: 52,
          height: 32,
          borderRadius: '999px',
          display: 'grid',
          placeItems: 'center',
          color: active ? '#FFFFFF' : 'inherit',
          backgroundImage: active ? DEFAULT_COLORS.gradient : 'none',
          boxShadow: active ? `0 6px 14px ${alpha(RED, dark ? 0.45 : 0.32)}` : 'none',
          transition: 'box-shadow .25s, transform .2s',
          transform: active ? 'scale(1)' : 'scale(.92)',
          '& svg': { fontSize: 22 },
        }}
      >
        <Icon />
      </Box>
      <Typography component="span" sx={{ fontSize: 11.5, fontWeight: active ? 700 : 600, lineHeight: 1 }}>
        {label}
      </Typography>
    </ButtonBase>
  );
}

export default function AdminShell() {
  const { pathname } = useLocation();
  const logout = useAdminAuth((s) => s.logout);
  const toast = useToast();
  const active = NAV.find((n) => pathname.startsWith(n.to))?.to;
  // страницы с формой (товар, магазин): внизу панель «Сохранить»
  const isForm = /\/admin\/(products|stores)\/[^/]+/.test(pathname);

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      {/* Компьютер: тёмное боковое меню */}
      <Box
        component="nav"
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          position: 'fixed',
          inset: '0 auto 0 0',
          width: SIDEBAR_WIDTH,
          p: 2,
          color: '#FFFFFF',
          backgroundImage: DEFAULT_COLORS.hero,
          zIndex: (t) => t.zIndex.appBar,
        }}
      >
        <Box sx={{ px: 1, pt: 1, pb: 3 }}>
          <Brand light />
        </Box>

        <List disablePadding sx={{ display: 'grid', gap: 0.5 }}>
          {NAV.map(({ to, label, icon: Icon }) => (
            <ListItemButton
              key={to}
              component={RouterLink}
              to={to}
              selected={active === to}
              sx={{
                borderRadius: '12px',
                color: 'rgba(255,255,255,.72)',
                py: 1.1,
                transition: 'background-color .2s, color .2s',
                '&:hover': { bgcolor: 'rgba(255,255,255,.08)', color: '#FFFFFF' },
                '&.Mui-selected, &.Mui-selected:hover': {
                  color: '#FFFFFF',
                  backgroundImage: DEFAULT_COLORS.gradient,
                  boxShadow: `0 6px 16px ${alpha(RED, 0.4)}`,
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: 600, fontSize: 15 } } }} />
            </ListItemButton>
          ))}
        </List>

        <List disablePadding sx={{ mt: 'auto', display: 'grid', gap: 0.5 }}>
          {[
            { label: 'Открыть сайт', icon: OpenInNewRounded, props: { component: 'a', href: '/', target: '_blank' } },
            { label: 'Выйти', icon: LogoutRounded, props: { onClick: logout } },
          ].map(({ label, icon: Icon, props }) => (
            <ListItemButton
              key={label}
              {...props}
              sx={{
                borderRadius: '12px',
                color: 'rgba(255,255,255,.6)',
                '&:hover': { bgcolor: 'rgba(255,255,255,.08)', color: '#FFFFFF' },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: 500, fontSize: 14 } } }} />
            </ListItemButton>
          ))}
        </List>
      </Box>

      {/* Планшет: узкая тёмная панель — как меню на компьютере, но компактнее */}
      <Box
        component="nav"
        sx={{
          display: { xs: 'none', sm: 'flex', md: 'none' },
          flexDirection: 'column',
          alignItems: 'center',
          position: 'fixed',
          inset: '0 auto 0 0',
          width: RAIL_WIDTH,
          py: 2,
          gap: 0.5,
          backgroundImage: DEFAULT_COLORS.hero,
          zIndex: (t) => t.zIndex.appBar,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <LogoBadge size={44} />
        </Box>
        <Box sx={{ display: 'grid', gap: 0.75, width: '100%', px: 1 }}>
          {NAV.map((item) => (
            <PillItem key={item.to} {...item} active={active === item.to} tone="dark" />
          ))}
        </Box>
        <Box sx={{ mt: 'auto', display: 'grid', gap: 0.5, justifyItems: 'center' }}>
          <Tooltip title="Открыть сайт" placement="right">
            <IconButton component="a" href="/" target="_blank" aria-label="Открыть сайт" sx={RAIL_ICON}>
              <OpenInNewRounded fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Выйти" placement="right">
            <IconButton onClick={logout} aria-label="Выйти" sx={RAIL_ICON}>
              <LogoutRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Телефон: шапка */}
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          display: { sm: 'none' },
          bgcolor: 'rgba(255,255,255,.92)',
          backdropFilter: 'saturate(180%) blur(12px)',
          boxShadow: '0 1px 0 rgba(20,20,43,.06)',
        }}
      >
        <Toolbar sx={{ gap: 1, minHeight: 60 }}>
          <Brand />
          <Box sx={{ flex: 1 }} />
          <Tooltip title="Открыть сайт">
            <IconButton component="a" href="/" target="_blank" aria-label="Открыть сайт">
              <OpenInNewRounded fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Выйти">
            <IconButton onClick={logout} aria-label="Выйти">
              <LogoutRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Содержимое */}
      <Box
        component="main"
        sx={{
          ml: { sm: `${RAIL_WIDTH}px`, md: `${SIDEBAR_WIDTH}px` },
          pb: { xs: `calc(${BOTTOM_NAV} + 16px)`, sm: 6 },
        }}
      >
        <Container maxWidth="lg" key={pathname} sx={{ pt: { xs: 2, sm: 3, md: 4 }, ...enter(0, fadeIn, 0.3) }}>
          <Outlet />
        </Container>
      </Box>

      {/* Телефон: нижнее меню — светлая плавающая карточка «из стекла» */}
      <Box
        component="nav"
        sx={{
          display: { xs: 'grid', sm: 'none' },
          gridTemplateColumns: `repeat(${NAV.length}, 1fr)`,
          position: 'fixed',
          left: 12,
          right: 12,
          bottom: 'calc(12px + env(safe-area-inset-bottom))',
          zIndex: (t) => t.zIndex.appBar,
          px: 0.75,
          py: 0.75,
          borderRadius: '24px',
          bgcolor: 'rgba(255,255,255,.9)',
          backdropFilter: 'saturate(180%) blur(18px)',
          border: '1px solid rgba(20,20,43,.06)',
          boxShadow: '0 1px 2px rgba(20,20,43,.06), 0 10px 30px rgba(20,20,43,.12), inset 0 1px 0 rgba(255,255,255,.8)',
        }}
      >
        {NAV.map((item) => (
          <PillItem key={item.to} {...item} active={active === item.to} tone="light" />
        ))}
      </Box>

      {/* в формах снизу панель «Сохранить» — кнопка «Наверх» встаёт над ней */}
      <ScrollTopButton
        bottom={
          isForm
            ? { xs: `calc(${BOTTOM_NAV} + 76px)`, sm: 96 }
            : { xs: `calc(${BOTTOM_NAV} + 4px)`, sm: 28 }
        }
      />

      <Snackbar
        open={!!toast.message}
        message={toast.message}
        autoHideDuration={2500}
        onClose={toast.hide}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: `calc(${BOTTOM_NAV} + 8px) !important`, sm: '24px !important' } }}
      />
    </Box>
  );
}
