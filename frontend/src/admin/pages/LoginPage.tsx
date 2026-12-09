import { useState, type FormEvent } from 'react';
import { Box, Button, Card, CircularProgress, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import LockRounded from '@mui/icons-material/LockRounded';
import LogoBadge from '../../components/LogoBadge';
import Decor from '../../components/Decor';
import { DEFAULT_COLORS } from '../../theme';
import { enter, zoomIn } from '../../utils/animations';
import { PHONE_PREFIX, formatPhoneLocal, isPhoneLocalValid } from '../../utils/format';
import { errorText } from '../../api/client';
import { useAdminAuth } from '../store';

export default function LoginPage() {
  const login = useAdminAuth((s) => s.login);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // текст ошибки с сервера: неверный номер/пароль, много попыток, нет связи
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const phoneError = submitted && !isPhoneLocalValid(phone);
  const passwordError = submitted && !password;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isPhoneLocalValid(phone) || !password || loading) return;
    setLoading(true);
    try {
      await login(phone, password);
    } catch (err) {
      setError(errorText(err));
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: DEFAULT_COLORS.hero,
      }}
    >
      <Decor accent="rgba(232,20,27,.55)" />

      <Card
        component="form"
        onSubmit={submit}
        noValidate
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 400,
          p: { xs: 3, sm: 4 },
          borderRadius: '24px',
          boxShadow: '0 24px 60px rgba(0,0,0,.35)',
          display: 'grid',
          gap: 2,
          ...enter(0.05),
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', mb: 1 }}>
          <Box sx={enter(0.15, zoomIn, 0.5)}>
            <LogoBadge size={76} />
          </Box>
          <Typography component="h1" sx={{ mt: 2, fontWeight: 800, fontSize: 24 }}>
            Вход в админку
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            MixShop · Панель управления
          </Typography>
        </Box>

        <TextField
          label="Номер телефона"
          placeholder="555 52 52 52"
          type="tel"
          value={phone}
          onChange={(e) => {
            setPhone(formatPhoneLocal(e.target.value));
            setError('');
          }}
          autoComplete="username"
          autoFocus
          error={phoneError || !!error}
          helperText={phoneError ? 'Введите номер: 9 цифр после +996' : ' '}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start" sx={{ '& p': { color: 'text.primary', fontWeight: 500 } }}>
                  {PHONE_PREFIX}
                </InputAdornment>
              ),
            },
            htmlInput: { inputMode: 'tel' },
          }}
        />
        <TextField
          label="Пароль"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
          autoComplete="current-password"
          error={passwordError || !!error}
          helperText={passwordError ? 'Введите пароль' : error || ' '}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((v) => !v)}
                    edge="end"
                    aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  >
                    {showPassword ? <VisibilityOffRounded /> : <VisibilityRounded />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <LockRounded />}
        >
          {loading ? 'Входим…' : 'Войти'}
        </Button>
      </Card>
    </Box>
  );
}
