import { useState } from 'react';
import {
  Box,
  Button,
  ButtonBase,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tab,
  Tabs,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddRounded from '@mui/icons-material/AddRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import KeyboardArrowUpRounded from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import CategoryRounded from '@mui/icons-material/CategoryRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import AppsRounded from '@mui/icons-material/AppsRounded';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { CATEGORY_ICONS, ICON_GROUPS, iconSearchText } from '../../config/categoryIcons';

/** Порядок групп иконок: свой магазин, общие, остальные. */
const rank = (group: string, storeId: string) => (group === storeId ? 0 : group === 'common' ? 1 : 2);
import { plural } from '../../utils/format';
import { errorText } from '../../api/client';
import { useAdminStore, useToast } from '../store';
import { ADMIN, normalize } from '../utils';
import { AddButton, ConfirmDialog, EmptyState, PageHeader } from '../components/ui';
import { CategoryBadge } from '../components/Thumb';
import type { Category, Store, StoreId } from '../../types';

export default function CategoriesPage() {
  const stores = useAdminStore((s) => s.stores);
  const categories = useAdminStore((s) => s.categories);
  const products = useAdminStore((s) => s.products);
  const moveCategoryApi = useAdminStore((s) => s.moveCategory);
  const deleteCategory = useAdminStore((s) => s.deleteCategory);
  const showToast = useToast((s) => s.show);
  // порядок меняется сразу; не сохранился — вернётся обратно
  const moveCategory = (id: string, direction: -1 | 1) =>
    moveCategoryApi(id, direction).catch((e) => showToast(errorText(e)));

  const [params, setParams] = useSearchParams();
  const storeId = (params.get('store') ?? stores[0].id) as StoreId;
  const store = stores.find((s) => s.id === storeId) ?? stores[0];
  const list = categories.filter((c) => c.storeId === store.id);

  // undefined — диалог закрыт, null — новая категория
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const countOf = (id: string) => products.filter((p) => p.categoryId === id).length;
  const deleteCount = toDelete ? countOf(toDelete.id) : 0;

  return (
    <>
      <PageHeader
        title="Категории"
        subtitle="Порядок здесь = порядок на сайте"
        actions={<AddButton title="Добавить категорию" onClick={() => setEditing(null)} />}
      />

      <Card sx={{ borderRadius: '18px', mb: 2 }}>
        <Tabs
          value={store.id}
          onChange={(_, v) => setParams({ store: v }, { replace: true })}
          variant="scrollable"
          scrollButtons={false}
          sx={{
            px: 1,
            '& .MuiTab-root': { minHeight: 56, fontWeight: 600 },
            '& .MuiTabs-indicator': { bgcolor: store.colors.primary, height: 3, borderRadius: 3 },
            '& .Mui-selected': { color: `${store.colors.primary} !important` },
          }}
        >
          {stores.map((s) => (
            <Tab
              key={s.id}
              value={s.id}
              iconPosition="start"
              icon={<Box component="img" src={s.icon} alt="" sx={{ width: 24, height: 24 }} />}
              label={`${s.name} · ${categories.filter((c) => c.storeId === s.id).length}`}
            />
          ))}
        </Tabs>
      </Card>

      {list.length === 0 ? (
        <EmptyState
          icon={<CategoryRounded />}
          title="Категорий пока нет"
          text={`Добавьте первую категорию для ${store.name}`}
          action={
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => setEditing(null)}>
              Добавить категорию
            </Button>
          }
        />
      ) : (
        <Box sx={{ display: 'grid', gap: 1 }}>
          {list.map((c, i) => {
            const count = countOf(c.id);
            return (
              <Card
                key={c.id}
                sx={{
                  borderRadius: '16px',
                  p: 1.25,
                  pl: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: { xs: 1, sm: 1.5 },
                  // на телефоне кнопки компактнее, чтобы осталось место для названия
                  '& > .MuiIconButton-root': { p: { xs: 0.75, sm: 1 } },
                }}
              >
                <CategoryBadge icon={c.icon} store={store} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {c.name}
                  </Typography>
                  <Typography
                    component={RouterLink}
                    to={`${ADMIN}/products?store=${store.id}&category=${c.id}`}
                    variant="body2"
                    sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                  >
                    {count} {plural(count, ['товар', 'товара', 'товаров'])}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' } }}>
                  <IconButton size="small" disabled={i === 0} onClick={() => moveCategory(c.id, -1)} aria-label="Выше">
                    <KeyboardArrowUpRounded fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    disabled={i === list.length - 1}
                    onClick={() => moveCategory(c.id, 1)}
                    aria-label="Ниже"
                  >
                    <KeyboardArrowDownRounded fontSize="small" />
                  </IconButton>
                </Box>
                <Tooltip title="Изменить">
                  <IconButton onClick={() => setEditing(c)} aria-label="Изменить">
                    <EditRounded fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Удалить">
                  <IconButton onClick={() => setToDelete(c)} aria-label="Удалить" sx={{ '&:hover': { color: 'error.main' } }}>
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Card>
            );
          })}
        </Box>
      )}

      {editing !== undefined && (
        <CategoryDialog store={store} category={editing ?? undefined} onClose={() => setEditing(undefined)} />
      )}

      {/* Категорию с товарами удалить нельзя — иначе товары «потеряются» */}
      {toDelete && deleteCount > 0 ? (
        <Dialog open onClose={() => setToDelete(null)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: '20px' } } }}>
          <DialogTitle sx={{ fontWeight: 700 }}>Нельзя удалить</DialogTitle>
          <DialogContent sx={{ color: 'text.secondary' }}>
            В категории «{toDelete.name}» {deleteCount} {plural(deleteCount, ['товар', 'товара', 'товаров'])}. Сначала
            перенесите их в другую категорию или удалите.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setToDelete(null)} color="inherit">
              Закрыть
            </Button>
            <Button
              component={RouterLink}
              to={`${ADMIN}/products?store=${toDelete.storeId}&category=${toDelete.id}`}
              variant="contained"
            >
              К товарам
            </Button>
          </DialogActions>
        </Dialog>
      ) : (
        <ConfirmDialog
          open={!!toDelete}
          title="Удалить категорию?"
          text={toDelete ? `Категория «${toDelete.name}» пустая, её можно удалить.` : undefined}
          onClose={() => setToDelete(null)}
          onConfirm={async () => {
            if (!toDelete) return;
            await deleteCategory(toDelete.id);
            showToast('Категория удалена');
          }}
        />
      )}
    </>
  );
}

function CategoryDialog({ store, category, onClose }: { store: Store; category?: Category; onClose: () => void }) {
  const saveCategory = useAdminStore((s) => s.saveCategory);
  const showToast = useToast((s) => s.show);
  const [name, setName] = useState(category?.name ?? '');
  const [icon, setIcon] = useState(category?.icon ?? '');
  // поиск по подписи иконки: «мяч», «кух», «коляск»
  const [iconQuery, setIconQuery] = useState('');
  const q = normalize(iconQuery);
  const groups = [...ICON_GROUPS]
    .sort((a, b) => rank(a.id, store.id) - rank(b.id, store.id))
    .map((g) => ({ ...g, keys: q ? g.keys.filter((k) => normalize(iconSearchText(k)).includes(q)) : g.keys }))
    .filter((g) => g.keys.length > 0);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const nameError = !name.trim();

  const save = async () => {
    setSubmitted(true);
    if (nameError || saving) return;
    setSaving(true);
    try {
      await saveCategory(
        { storeId: category?.storeId ?? store.id, name: name.trim(), icon: icon || undefined },
        category?.id,
      );
      showToast(category ? 'Категория сохранена' : 'Категория добавлена');
      onClose();
    } catch (e) {
      showToast(errorText(e));
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: '20px' } } }}>
      <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <CategoryBadge icon={icon} store={store} size={40} />
        <Box>
          {category ? 'Изменить категорию' : 'Новая категория'}
          <Typography variant="body2" sx={{ color: store.colors.primary, fontWeight: 600 }}>
            {store.name}
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <TextField
          label="Название"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={submitted && nameError}
          helperText={submitted && nameError ? 'Введите название' : ' '}
          onKeyDown={(e) => e.key === 'Enter' && void save()}
          sx={{ mt: 1 }}
        />
        <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Иконка</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
          Нет подходящей — выберите «Разное»
        </Typography>
        <TextField
          size="small"
          placeholder="Найти иконку: мяч, кухня, коляска…"
          value={iconQuery}
          onChange={(e) => setIconQuery(e.target.value)}
          sx={{ mb: 1.5 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: iconQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" edge="end" aria-label="Очистить поиск" onClick={() => setIconQuery('')}>
                    <CloseRounded fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />
        {/* сначала иконки этого магазина, потом остальные; при поиске — только подходящие */}
        <Box sx={{ height: 300, overflowY: 'auto', p: 0.5, m: -0.5 }}>
          {groups.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <Typography variant="body2">Ничего не нашлось по «{iconQuery.trim()}»</Typography>
              <Button
                size="small"
                startIcon={<AppsRounded />}
                onClick={() => {
                  setIcon('mixed');
                  setIconQuery('');
                }}
                sx={{ mt: 1 }}
              >
                Выбрать «Разное»
              </Button>
            </Box>
          )}
          {groups.map((group) => (
              <Box key={group.id} sx={{ mb: 1.5 }}>
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '.06em',
                    textTransform: 'uppercase',
                    color: 'text.secondary',
                    mb: 0.75,
                  }}
                >
                  {group.title}
                </Typography>
                <Box sx={{ display: 'grid', gap: 0.75, gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))' }}>
                  {group.keys.map((key) => {
                    const { icon: Icon, label } = CATEGORY_ICONS[key];
                    const selected = icon === key;
                    return (
                      <ButtonBase
                        key={key}
                        onClick={() => setIcon(key)}
                        sx={{
                          flexDirection: 'column',
                          gap: 0.5,
                          py: 1,
                          px: 0.5,
                          borderRadius: '12px',
                          border: '2px solid',
                          borderColor: selected ? store.colors.primary : 'transparent',
                          bgcolor: selected ? store.colors.soft : '#F6F6F9',
                          color: selected ? store.colors.primary : 'text.secondary',
                          transition: 'background-color .15s, border-color .15s',
                          '&:hover': { bgcolor: selected ? store.colors.soft : alpha(store.colors.primary, 0.06) },
                        }}
                      >
                        <Icon />
                        <Typography sx={{ fontSize: 11, lineHeight: 1.2, textAlign: 'center', fontWeight: selected ? 700 : 500 }}>
                          {label}
                        </Typography>
                      </ButtonBase>
                    );
                  })}
                </Box>
              </Box>
            ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Отмена
        </Button>
        <Button variant="contained" onClick={() => void save()} disabled={saving} sx={{ px: 3 }}>
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
