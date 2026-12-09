import { useRef, useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddRounded from '@mui/icons-material/AddRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import AddPhotoAlternateRounded from '@mui/icons-material/AddPhotoAlternateRounded';
import ViewCarouselRounded from '@mui/icons-material/ViewCarouselRounded';
import StorefrontRounded from '@mui/icons-material/StorefrontRounded';
import LinkRounded from '@mui/icons-material/LinkRounded';
import { useNavigate, useParams } from 'react-router-dom';
import LogoBadge from '../../components/LogoBadge';
import Decor from '../../components/Decor';
import { ApiError, errorText } from '../../api/client';
import { uploadImage, useAdminStore, useToast } from '../store';
import { ADMIN } from '../utils';
import BannerArt from '../../components/BannerArt';
import { ConfirmDialog, EmptyState, PageHeader, SaveBar, Section } from '../components/ui';
import type { Banner, Store } from '../../types';

/** Баннер на сайте показывается в этой пропорции — подсказка для загрузки. */
const BANNER_RATIO = '8 / 3';

export default function StoreEditPage() {
  const { storeId } = useParams();
  const store = useAdminStore((s) => s.stores.find((x) => x.id === storeId));
  if (!store) {
    return (
      <>
        <PageHeader title="Магазин" back={`${ADMIN}/stores`} />
        <EmptyState icon={<StorefrontRounded />} title="Магазин не найден" />
      </>
    );
  }
  return <StoreForm key={store.id} store={store} />;
}

function StoreForm({ store }: { store: Store }) {
  const navigate = useNavigate();
  const saveStore = useAdminStore((s) => s.saveStore);
  const allBanners = useAdminStore((s) => s.banners);
  const banners = allBanners.filter((b) => b.storeId === store.id);
  const saveBanner = useAdminStore((s) => s.saveBanner);
  const deleteBanner = useAdminStore((s) => s.deleteBanner);
  const showToast = useToast((s) => s.show);

  const [name, setName] = useState(store.name);
  const [tagline, setTagline] = useState(store.tagline);
  const [description, setDescription] = useState(store.description);
  const [icon, setIcon] = useState(store.icon);
  const [submitted, setSubmitted] = useState(false);
  // undefined — диалог закрыт, null — новый баннер
  const [editingBanner, setEditingBanner] = useState<Banner | null | undefined>(undefined);
  const [bannerToDelete, setBannerToDelete] = useState<Banner | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);

  const nameError = !name.trim();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (nameError || saving || logoUploading) return;
    setSaving(true);
    try {
      await saveStore(store.id, { name: name.trim(), tagline: tagline.trim(), description: description.trim(), icon });
      showToast('Магазин сохранён');
      navigate(`${ADMIN}/stores`);
    } catch (err) {
      showToast(errorText(err));
      setSaving(false);
    }
  };

  const uploadLogo = async (file: File | undefined) => {
    if (!file) return;
    setLogoUploading(true);
    try {
      setIcon(await uploadImage(file, 'logo'));
    } catch (err) {
      showToast(errorText(err));
    } finally {
      setLogoUploading(false);
    }
  };

  /** Включить/скрыть баннер — сохраняется сразу. */
  const toggleBanner = ({ id, ...rest }: Banner, active: boolean) =>
    saveBanner({ ...rest, active }, id).catch((err) => showToast(errorText(err)));

  return (
    <Box component="form" onSubmit={submit} noValidate>
      <PageHeader back={`${ADMIN}/stores`} title={store.name} subtitle="Изменения видны в превью сразу" />

      {/* Превью баннера магазина — как на сайте */}
      <Card
        sx={{
          borderRadius: '22px',
          mb: 2,
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: store.colors.hero,
          color: '#FFFFFF',
          p: { xs: 2.5, md: 3.5 },
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 2, md: 3 },
        }}
      >
        <Decor accent={store.id === 'plus' ? 'rgba(232,20,27,.55)' : 'rgba(255,255,255,.14)'} />
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            px: 1,
            py: 0.25,
            borderRadius: '6px',
            bgcolor: 'rgba(0,0,0,.25)',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '.06em',
          }}
        >
          ПРЕВЬЮ
        </Box>
        <LogoBadge src={icon} size={{ xs: 72, md: 96 }} />
        <Box sx={{ position: 'relative', minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 24, md: 34 }, lineHeight: 1.15 }}>
            {name || 'Название магазина'}
          </Typography>
          <Typography sx={{ fontSize: { xs: 13, md: 16 }, opacity: 0.88, mt: 0.5 }}>
            {description || 'Описание магазина'}
          </Typography>
        </Box>
      </Card>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <Section title="Информация">
          <Box sx={{ display: 'grid', gap: 1 }}>
            <TextField
              label="Название"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={submitted && nameError}
              helperText={submitted && nameError ? 'Введите название' : ' '}
            />
            <TextField
              label="Короткая подпись"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              helperText="Например: «Медицинские товары»"
            />
            <TextField
              label="Описание"
              multiline
              minRows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              helperText="Под названием на баннере и на карточке магазина"
              sx={{ mt: 1 }}
            />
          </Box>
        </Section>

        <Section title="Логотип" hint="Квадратный значок, лучше SVG или PNG на прозрачном фоне">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Box sx={{ p: 1.5, borderRadius: '20px', backgroundImage: store.colors.hero }}>
              <LogoBadge src={icon} size={88} />
            </Box>
            <Box sx={{ display: 'grid', gap: 1 }}>
              <Button
                variant="outlined"
                color="inherit"
                disabled={logoUploading}
                startIcon={logoUploading ? <CircularProgress size={16} color="inherit" /> : <AddPhotoAlternateRounded />}
                onClick={() => logoInput.current?.click()}
              >
                {logoUploading ? 'Загружаем…' : 'Заменить'}
              </Button>
              {icon !== store.icon && (
                <Button color="inherit" size="small" onClick={() => setIcon(store.icon)}>
                  Вернуть прежний
                </Button>
              )}
            </Box>
            <input
              ref={logoInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                void uploadLogo(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </Box>
        </Section>

        <Box sx={{ gridColumn: '1 / -1' }}>
          <Section
            title="Рекламные баннеры"
            hint="Листаются вверху страницы магазина. Размер картинки — 1600 × 600"
            action={
              <Button startIcon={<AddRounded />} onClick={() => setEditingBanner(null)}>
                Добавить
              </Button>
            }
          >
            {banners.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
                <ViewCarouselRounded sx={{ fontSize: 40, opacity: 0.5 }} />
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Баннеров пока нет
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' } }}>
                {banners.map((b) => (
                  <Box key={b.id} sx={{ borderRadius: '16px', overflow: 'hidden', border: 1, borderColor: 'divider' }}>
                    <Box sx={{ position: 'relative', aspectRatio: BANNER_RATIO, bgcolor: '#F3F4F8' }}>
                      <Box sx={{ width: '100%', height: '100%', opacity: b.active ? 1 : 0.4 }}>
                        <BannerArt
                          image={b.image}
                          title={b.title}
                          subtitle={b.subtitle}
                          withButton={!!b.link}
                          accent={store.colors.primary}
                          compact
                        />
                      </Box>
                      {!b.active && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            px: 1,
                            py: 0.25,
                            borderRadius: '6px',
                            bgcolor: 'rgba(22,22,29,.75)',
                            color: '#FFFFFF',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          Скрыт
                        </Box>
                      )}
                    </Box>
                    <Box sx={{ p: 1.25, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>
                          {b.title || 'Без текста'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }} noWrap>
                          <LinkRounded sx={{ fontSize: 14 }} /> {b.link || 'без ссылки'}
                        </Typography>
                      </Box>
                      <Tooltip title={b.active ? 'Скрыть' : 'Показать'}>
                        <Switch
                          size="small"
                          color="success"
                          checked={b.active}
                          onChange={(e) => void toggleBanner(b, e.target.checked)}
                        />
                      </Tooltip>
                      <IconButton size="small" onClick={() => setEditingBanner(b)} aria-label="Изменить">
                        <EditRounded fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => setBannerToDelete(b)} aria-label="Удалить" sx={{ '&:hover': { color: 'error.main' } }}>
                        <DeleteOutlineRounded fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Section>
        </Box>
      </Box>

      <SaveBar>
        <Button color="inherit" onClick={() => navigate(`${ADMIN}/stores`)}>
          Отмена
        </Button>
        <Button type="submit" variant="contained" disabled={saving || logoUploading} sx={{ px: 4 }}>
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </SaveBar>

      {editingBanner !== undefined && (
        <BannerDialog store={store} banner={editingBanner ?? undefined} onClose={() => setEditingBanner(undefined)} />
      )}
      <ConfirmDialog
        open={!!bannerToDelete}
        title="Удалить баннер?"
        text="Баннер пропадёт с сайта. Если нужно убрать его временно — просто выключите его."
        onClose={() => setBannerToDelete(null)}
        onConfirm={async () => {
          if (!bannerToDelete) return;
          await deleteBanner(bannerToDelete.id);
          showToast('Баннер удалён');
        }}
      />
    </Box>
  );
}

function BannerDialog({ store, banner, onClose }: { store: Store; banner?: Banner; onClose: () => void }) {
  const storeId = store.id;
  const saveBanner = useAdminStore((s) => s.saveBanner);
  const showToast = useToast((s) => s.show);
  const [image, setImage] = useState(banner?.image ?? '');
  const [title, setTitle] = useState(banner?.title ?? '');
  const [subtitle, setSubtitle] = useState(banner?.subtitle ?? '');
  const [link, setLink] = useState(banner?.link ?? '');
  const [active, setActive] = useState(banner?.active ?? true);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [linkError, setLinkError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      setImage(await uploadImage(file, 'banner'));
    } catch (err) {
      showToast(errorText(err));
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSubmitted(true);
    if (!image || saving || uploading) return;
    setSaving(true);
    try {
      await saveBanner({ storeId, image, title: title.trim(), subtitle: subtitle.trim(), link: link.trim(), active }, banner?.id);
      showToast(banner ? 'Баннер сохранён' : 'Баннер добавлен');
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.fields.link) setLinkError(err.fields.link);
      showToast(errorText(err));
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: '20px' } } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{banner ? 'Изменить баннер' : 'Новый баннер'}</DialogTitle>
      <DialogContent>
        <Box
          component="button"
          type="button"
          onClick={() => input.current?.click()}
          sx={{
            width: '100%',
            aspectRatio: BANNER_RATIO,
            p: 0,
            borderRadius: '16px',
            overflow: 'hidden',
            position: 'relative',
            cursor: 'pointer',
            font: 'inherit',
            border: '2px dashed',
            borderColor: submitted && !image ? 'error.main' : image ? 'transparent' : 'divider',
            bgcolor: '#F6F6F9',
            color: 'text.secondary',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,
            '&:hover .change': { opacity: 1 },
          }}
        >
          {uploading ? (
            <CircularProgress size={32} aria-label="Картинка загружается" />
          ) : image ? (
            <>
              {/* живое превью: как баннер будет выглядеть на сайте */}
              <Box sx={{ position: 'absolute', inset: 0, textAlign: 'left' }}>
                <BannerArt
                  image={image}
                  title={title.trim()}
                  subtitle={subtitle.trim()}
                  withButton={!!link.trim()}
                  accent={store.colors.primary}
                  compact
                />
              </Box>
              <Box
                className="change"
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'rgba(22,22,29,.45)',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  opacity: 0,
                  transition: 'opacity .2s',
                }}
              >
                Заменить картинку
              </Box>
            </>
          ) : (
            <>
              <AddPhotoAlternateRounded sx={{ fontSize: 36 }} />
              <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Загрузить картинку</Typography>
              <Typography variant="caption">1600 × 600, JPG или PNG</Typography>
            </>
          )}
        </Box>
        {submitted && !image && (
          <Typography variant="caption" sx={{ color: 'error.main', display: 'block', mt: 0.5, ml: 1.5 }}>
            Добавьте картинку
          </Typography>
        )}
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <Box sx={{ display: 'grid', gap: 1, mt: 2.5 }}>
          <TextField
            label="Заголовок на баннере"
            placeholder="Скидки до 15% на беговые дорожки"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            helperText="Крупный текст поверх картинки. Пусто — только картинка"
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            label="Подзаголовок (необязательно)"
            placeholder="Складные модели для дома — доставка по Бишкеку"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            helperText=" "
            slotProps={{ htmlInput: { maxLength: 160 } }}
          />
          <TextField
            label="Ссылка (необязательно)"
            placeholder={`/store/${storeId}/catalog`}
            value={link}
            onChange={(e) => {
              setLink(e.target.value);
              setLinkError('');
            }}
            error={!!linkError}
            helperText={linkError || 'Куда ведёт кнопка «Смотреть»: адрес страницы сайта (товар, каталог). Пусто — без кнопки'}
          />
          <FormControlLabel
            control={<Switch checked={active} onChange={(e) => setActive(e.target.checked)} color="success" />}
            label={active ? 'Показывать на сайте' : 'Скрыт'}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Отмена
        </Button>
        <Button variant="contained" onClick={() => void save()} disabled={saving || uploading} sx={{ px: 3 }}>
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
