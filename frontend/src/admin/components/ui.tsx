import { useState, type ReactNode } from 'react';
import { Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Tooltip, Typography } from '@mui/material';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import { Link as RouterLink } from 'react-router-dom';
import { BOTTOM_NAV } from './AdminShell';
import { errorText } from '../../api/client';
import { useToast } from '../store';

/** Заголовок страницы: «назад», название, подпись и кнопки справа. */
export function PageHeader({
  title,
  subtitle,
  back,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: string;
  actions?: ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: { xs: 2, md: 3 } }}>
      {back && (
        <IconButton
          component={RouterLink}
          to={back}
          aria-label="Назад"
          sx={{ bgcolor: 'background.paper', boxShadow: '0 1px 4px rgba(20,20,43,.08)' }}
        >
          <ArrowBackRounded fontSize="small" />
        </IconButton>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="h1" sx={{ fontWeight: 800, fontSize: { xs: 22, md: 28 }, lineHeight: 1.2 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{actions}</Box>}
    </Box>
  );
}

/** Белая карточка-раздел формы с заголовком. */
export function Section({ title, hint, children, action }: { title: string; hint?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card sx={{ p: { xs: 2, md: 2.5 }, borderRadius: '18px' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 16 }}>{title}</Typography>
          {hint && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
              {hint}
            </Typography>
          )}
        </Box>
        {action}
      </Box>
      {children}
    </Card>
  );
}

/** Панель «Сохранить / Отмена», прилипает к низу экрана (на телефоне — над нижним меню). */
export function SaveBar({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        position: 'sticky',
        bottom: { xs: `calc(${BOTTOM_NAV} + 4px)`, sm: 16 },
        mt: 3,
        zIndex: 2,
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 1,
        p: 1.25,
        borderRadius: '16px',
        bgcolor: 'rgba(255,255,255,.92)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 6px 24px rgba(20,20,43,.14)',
        '& > *': { flex: { xs: 1, sm: 'none' } },
      }}
    >
      {children}
    </Box>
  );
}

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = 'Удалить',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  text?: ReactNode;
  confirmLabel?: string;
  /** может вернуть Promise: окно ждёт ответа сервера, при ошибке остаётся открытым */
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const showToast = useToast((s) => s.show);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      showToast(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: '20px' } } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      {text && <DialogContent sx={{ color: 'text.secondary' }}>{text}</DialogContent>}
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit" disabled={busy}>
          Отмена
        </Button>
        <Button variant="contained" color="error" onClick={() => void confirm()} disabled={busy}>
          {busy ? 'Подождите…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Пустой список: иконка, текст и кнопка. */
export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <Card sx={{ borderRadius: '18px', p: { xs: 4, md: 6 }, textAlign: 'center' }}>
      <Box
        sx={{
          width: 64,
          height: 64,
          mx: 'auto',
          mb: 2,
          borderRadius: '20px',
          display: 'grid',
          placeItems: 'center',
          bgcolor: '#F3F4F8',
          color: 'text.secondary',
          '& svg': { fontSize: 32 },
        }}
      >
        {icon}
      </Box>
      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
      {text && (
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, maxWidth: 360, mx: 'auto' }}>
          {text}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Card>
  );
}

/** Кнопка «+» в шапке страницы: только знак, подпись — во всплывающей подсказке. */
export function AddButton({ title, to, onClick }: { title: string; to?: string; onClick?: () => void }) {
  const link = to ? { component: RouterLink, to } : {};
  return (
    <Tooltip title={title}>
      <Button
        {...link}
        onClick={onClick}
        variant="contained"
        aria-label={title}
        sx={{ minWidth: 0, width: 48, height: 48, p: 0, borderRadius: '16px', '& svg': { fontSize: 28 } }}
      >
        <AddRounded />
      </Button>
    </Tooltip>
  );
}
