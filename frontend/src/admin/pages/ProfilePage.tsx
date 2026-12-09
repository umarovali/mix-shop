import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import ShieldRounded from '@mui/icons-material/ShieldRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import { DEFAULT_COLORS } from '../../theme';
import { PHONE_PREFIX, formatPhoneLocal } from '../../utils/format';
import { ApiError, errorText } from '../../api/client';
import { PASSWORD_MIN, useAdminAuth, useToast } from '../store';
import { PageHeader, Section } from '../components/ui';

type Field = 'current' | 'next' | 'repeat';

export default function ProfilePage() {
  const phone = useAdminAuth((s) => s.phone);
  const logout = useAdminAuth((s) => s.logout);
  const changePassword = useAdminAuth((s) => s.changePassword);
  const showToast = useToast((s) => s.show);

  const [values, setValues] = useState<Record<Field, string>>({ current: '', next: '', repeat: '' });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (key: Field, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<Field, string>> = {};
    if (!values.current) errs.current = 'Введите текущий пароль';
    if (values.next.length < PASSWORD_MIN) errs.next = `Не короче ${PASSWORD_MIN} символов`;
    else if (values.next === values.current) errs.next = 'Новый пароль совпадает с текущим';
    if (values.repeat !== values.next) errs.repeat = 'Пароли не совпадают';
    setErrors(errs);
    if (Object.keys(errs).length || saving) return;

    setSaving(true);
    try {
      await changePassword(values.current, values.next);
      setValues({ current: '', next: '', repeat: '' });
      showToast('Пароль изменён. На других устройствах нужно войти заново');
    } catch (err) {
      // ошибки сервера по полям: currentPassword, newPassword
      const fields = err instanceof ApiError ? err.fields : {};
      if (fields.currentPassword || fields.newPassword) {
        setErrors({ current: fields.currentPassword, next: fields.newPassword });
      } else {
        showToast(errorText(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const passwordField = (key: Field, label: string, helper: string, autoComplete: string) => (
    <TextField
      label={label}
      type={show ? 'text' : 'password'}
      value={values[key]}
      onChange={(e) => set(key, e.target.value)}
      error={!!errors[key]}
      helperText={errors[key] ?? helper}
      autoComplete={autoComplete}
      slotProps={{
        input: {
          endAdornment:
            key === 'current' ? (
              <InputAdornment position="end">
                <IconButton onClick={() => setShow((v) => !v)} edge="end" aria-label={show ? 'Скрыть пароли' : 'Показать пароли'}>
                  {show ? <VisibilityOffRounded /> : <VisibilityRounded />}
                </IconButton>
              </InputAdornment>
            ) : undefined,
        },
      }}
    />
  );

  return (
    <>
      <PageHeader title="Профиль" />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1.3fr' }, alignItems: 'start' }}>
        <Section title="Аккаунт">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '18px',
                display: 'grid',
                placeItems: 'center',
                color: '#FFFFFF',
                backgroundImage: DEFAULT_COLORS.gradient,
                boxShadow: '0 6px 16px rgba(232,20,27,.3)',
              }}
            >
              <PersonRounded sx={{ fontSize: 30 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 17 }} noWrap>
                {PHONE_PREFIX} {formatPhoneLocal(phone)}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                <ShieldRounded sx={{ fontSize: 16 }} />
                <Typography variant="body2">Суперадмин</Typography>
              </Box>
            </Box>
          </Box>
          <Button variant="outlined" color="inherit" startIcon={<LogoutRounded />} onClick={logout} sx={{ mt: 2.5 }} fullWidth>
            Выйти из админки
          </Button>
        </Section>

        <Section title="Смена пароля">
          <Box component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: 1 }}>
            {passwordField('current', 'Текущий пароль', ' ', 'current-password')}
            {passwordField('next', 'Новый пароль', `Не короче ${PASSWORD_MIN} символов`, 'new-password')}
            {passwordField('repeat', 'Повторите новый пароль', ' ', 'new-password')}
            <Button type="submit" variant="contained" disabled={saving} sx={{ justifySelf: { sm: 'start' }, px: 4 }}>
              {saving ? 'Сохраняем…' : 'Сменить пароль'}
            </Button>
          </Box>
          <Alert severity="info" sx={{ mt: 2, borderRadius: '12px' }}>
            Забыли пароль? Его сбрасывает разработчик на сервере.
          </Alert>
        </Section>
      </Box>
    </>
  );
}
