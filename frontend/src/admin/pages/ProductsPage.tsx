import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  ButtonBase,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddRounded from '@mui/icons-material/AddRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import Inventory2Rounded from '@mui/icons-material/Inventory2Rounded';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import PhotoLibraryRounded from '@mui/icons-material/PhotoLibraryRounded';
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { formatPrice } from '../../utils/format';
import { getCategoryIcon } from '../../config/categoryIcons';
import { errorText } from '../../api/client';
import { useInfinite } from '../../utils/useInfinite';
import InfiniteSentinel from '../../components/InfiniteSentinel';
import { useAdminStore, useToast } from '../store';
import { ADMIN, normalize } from '../utils';
import { AddButton, ConfirmDialog, EmptyState, PageHeader } from '../components/ui';
import Thumb from '../components/Thumb';
import CategorySelect from '../components/CategorySelect';
import ProductPreview from '../components/ProductPreview';
import type { Category, Product, Store, StoreId } from '../../types';

type Stock = 'all' | 'in' | 'out' | 'new';

export default function ProductsPage() {
  const products = useAdminStore((s) => s.products);
  const stores = useAdminStore((s) => s.stores);
  const categories = useAdminStore((s) => s.categories);
  const deleteProduct = useAdminStore((s) => s.deleteProduct);
  const showToast = useToast((s) => s.show);

  // магазин и категория — в адресе, чтобы «Назад» из формы товара возвращал к тому же списку
  const [params, setParams] = useSearchParams();
  const storeId = (params.get('store') ?? 'all') as StoreId | 'all';
  const categoryId = params.get('category') ?? '';
  const [query, setQuery] = useState('');
  const [stock, setStock] = useState<Stock>('all');
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const setFilter = (key: 'store' | 'category', value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    if (key === 'store') next.delete('category');
    // категорию выбрали при «Все магазины» — выделяем и её магазин
    if (key === 'category' && value) {
      const store = categories.find((c) => c.id === value)?.storeId;
      if (store) next.set('store', store);
    }
    setParams(next, { replace: true });
  };

  const storeCategories = categories.filter((c) => c.storeId === storeId);
  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) map[p.categoryId] = (map[p.categoryId] ?? 0) + 1;
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return products.filter(
      (p) =>
        (storeId === 'all' || p.storeId === storeId) &&
        (!categoryId || p.categoryId === categoryId) &&
        (stock === 'all' || (stock === 'new' ? !!p.isNew : (stock === 'in') === p.inStock)) &&
        (!q || normalize(p.name).includes(q) || normalize(p.sku).includes(q)),
    );
  }, [products, storeId, categoryId, stock, query]);

  // по 20 карточек, следующие — при прокрутке; новые фильтры — снова с начала
  const { visible, hasMore, sentinelRef } = useInfinite(filtered, `${storeId}|${categoryId}|${stock}|${query}`);

  const newLink = `${ADMIN}/products/new${storeId !== 'all' ? `?store=${storeId}${categoryId ? `&category=${categoryId}` : ''}` : ''}`;
  const preview = products.find((p) => p.id === previewId);

  return (
    <>
      <PageHeader
        title="Товары"
        subtitle={`Всего ${products.length} · нет в наличии ${products.filter((p) => !p.inStock).length} · новинок ${products.filter((p) => p.isNew).length}`}
        actions={<AddButton title="Добавить товар" to={newLink} />}
      />

      <Card sx={{ borderRadius: '18px', p: 1.5, mb: 2, display: 'grid', gap: 1.5 }}>
        {/* Магазины: листается пальцем или тачпадом, полосу прокрутки не показываем */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
            mx: -1.5,
            px: 1.5,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Chip
            label="Все магазины"
            onClick={() => setFilter('store', 'all')}
            color={storeId === 'all' ? 'secondary' : 'default'}
            variant={storeId === 'all' ? 'filled' : 'outlined'}
          />
          {stores.map((s) => (
            <Chip
              key={s.id}
              avatar={<Box component="img" src={s.icon} alt="" sx={{ bgcolor: '#FFFFFF', borderRadius: '50%' }} />}
              label={s.name}
              onClick={() => setFilter('store', s.id)}
              variant={storeId === s.id ? 'filled' : 'outlined'}
              sx={storeId === s.id ? { bgcolor: s.colors.primary, color: '#FFFFFF', '&:hover': { bgcolor: s.colors.primary } } : undefined}
            />
          ))}
        </Box>

        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 240px 180px' } }}>
          <TextField
            size="small"
            placeholder="Название или артикул"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <CategorySelect
            size="small"
            categories={storeId === 'all' ? categories : storeCategories}
            stores={stores}
            counts={counts}
            value={categoryId}
            onChange={(id) => setFilter('category', id)}
            placeholder="Все категории"
          />
          <TextField select size="small" value={stock} onChange={(e) => setStock(e.target.value as Stock)}>
            <MenuItem value="all">Любое наличие</MenuItem>
            <MenuItem value="in">В наличии</MenuItem>
            <MenuItem value="out">Нет в наличии</MenuItem>
            <MenuItem value="new">Только новинки</MenuItem>
          </TextField>
        </Box>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Inventory2Rounded />}
          title="Товаров не найдено"
          text="Измените поиск или фильтры, или добавьте новый товар"
          action={
            <Button component={RouterLink} to={newLink} variant="contained" startIcon={<AddRounded />}>
              Добавить товар
            </Button>
          }
        />
      ) : (
        <>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, px: 0.5 }}>
            Найдено: {filtered.length}
          </Typography>
          <Box sx={{ display: 'grid', gap: 1.25 }}>
            {visible.map((p) => (
              <ProductItem
                key={p.id}
                product={p}
                store={stores.find((s) => s.id === p.storeId)}
                category={categories.find((c) => c.id === p.categoryId)}
                editLink={`${ADMIN}/products/${p.id}`}
                onView={() => setPreviewId(p.id)}
                onDelete={() => setToDelete(p)}
              />
            ))}
          </Box>
          <InfiniteSentinel sentinelRef={sentinelRef} hasMore={hasMore} />
        </>
      )}

      {preview && (
        <ProductPreview
          product={preview}
          store={stores.find((s) => s.id === preview.storeId)}
          category={categories.find((c) => c.id === preview.categoryId)}
          onClose={() => setPreviewId(null)}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Удалить товар?"
        text={toDelete ? `«${toDelete.name}» пропадёт с сайта. Отменить это будет нельзя.` : undefined}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          await deleteProduct(toDelete.id);
          showToast('Товар удалён');
        }}
      />
    </>
  );
}

/** Цена в плашке: «Розница 2 500 сом», «Опт 1 950 сом · от 5 шт.» */
function PricePill({ label, value, note, strong }: { label: string; value?: number; note?: string; strong?: boolean }) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 0.6,
        px: 1,
        py: 0.4,
        borderRadius: '8px',
        bgcolor: strong ? '#F3F4F8' : 'transparent',
        border: strong ? 'none' : '1px solid',
        borderColor: 'divider',
        whiteSpace: 'nowrap',
      }}
    >
      <Typography component="span" sx={{ fontSize: 11, color: 'text.secondary', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography component="span" sx={{ fontSize: 14, fontWeight: 700 }}>
        {value != null ? formatPrice(value) : '—'}
      </Typography>
      {note && (
        <Typography component="span" sx={{ fontSize: 11, color: 'text.secondary' }}>
          {note}
        </Typography>
      )}
    </Box>
  );
}

function ProductItem({
  product: p,
  store,
  category,
  editLink,
  onView,
  onDelete,
}: {
  product: Product;
  store?: Store;
  category?: Category;
  editLink: string;
  onView: () => void;
  onDelete: () => void;
}) {
  const setInStockApi = useAdminStore((s) => s.setInStock);
  const showToast = useToast((s) => s.show);
  // переключатель срабатывает сразу; не сохранилось — вернётся обратно и покажем почему
  const setInStock = (value: boolean) => setInStockApi(p.id, value).catch((e) => showToast(errorText(e)));
  const CategoryIcon = getCategoryIcon(category?.icon);
  const primary = store?.colors.primary ?? '#676773';

  return (
    <Card
      sx={{
        borderRadius: '18px',
        p: { xs: 1.5, md: 1.75 },
        display: 'grid',
        alignItems: 'center',
        columnGap: { xs: 1.5, md: 2 },
        rowGap: 1.25,
        gridTemplateColumns: { xs: '84px minmax(0, 1fr)', md: '84px minmax(0, 1fr) 200px 150px auto' },
        gridTemplateAreas: {
          xs: '"img info" "bar bar"',
          md: '"img info price stock actions"',
        },
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: '0 2px 4px rgba(20,20,43,.05), 0 10px 28px rgba(20,20,43,.1)' },
      }}
    >
      {/* Фото — по нажатию просмотр */}
      <ButtonBase
        onClick={onView}
        aria-label="Смотреть товар"
        sx={{ gridArea: 'img', position: 'relative', borderRadius: '16px', overflow: 'hidden', alignSelf: 'start' }}
      >
        <Box sx={{ filter: p.inStock ? 'none' : 'grayscale(.7)', opacity: p.inStock ? 1 : 0.7 }}>
          <Thumb src={p.images[0]} store={store} icon={category?.icon} size={84} />
        </Box>
        {p.images.length > 1 && (
          <Box
            sx={{
              position: 'absolute',
              right: 4,
              bottom: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 0.25,
              px: 0.5,
              borderRadius: '6px',
              bgcolor: 'rgba(22,22,29,.65)',
              color: '#FFFFFF',
              fontSize: 10,
              fontWeight: 700,
            }}
          >
            <PhotoLibraryRounded sx={{ fontSize: 11 }} />
            {p.images.length}
          </Box>
        )}
        {!p.inStock && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              py: 0.25,
              bgcolor: 'rgba(22,22,29,.72)',
              color: '#FFFFFF',
              fontSize: 10,
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            Закончился
          </Box>
        )}
      </ButtonBase>

      {/* Название и где лежит */}
      <Box sx={{ gridArea: 'info', minWidth: 0, alignSelf: 'start', pt: { md: 0.25 } }}>
        <Typography
          onClick={onView}
          sx={{
            fontWeight: 700,
            fontSize: 15,
            lineHeight: 1.3,
            cursor: 'pointer',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            '&:hover': { color: 'primary.main' },
          }}
        >
          {p.name}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
          {p.isNew && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                px: 0.75,
                py: 0.1,
                borderRadius: '6px',
                color: '#FFFFFF',
                backgroundImage: 'linear-gradient(135deg, #FFB020 0%, #FF7A00 100%)',
                fontSize: 11.5,
                fontWeight: 700,
              }}
            >
              <AutoAwesomeRounded sx={{ fontSize: 12 }} />
              Новинка
            </Box>
          )}
          <Box
            sx={{
              px: 0.75,
              py: 0.1,
              borderRadius: '6px',
              bgcolor: '#F3F4F8',
              fontSize: 11.5,
              fontWeight: 700,
              fontFamily: 'ui-monospace, "SF Mono", Consolas, monospace',
              color: 'text.secondary',
            }}
          >
            {p.sku}
          </Box>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              minWidth: 0,
              px: 0.75,
              py: 0.1,
              borderRadius: '6px',
              bgcolor: alpha(primary, 0.08),
              color: primary,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <CategoryIcon sx={{ fontSize: 14 }} />
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {category?.name ?? 'Без категории'}
            </Box>
          </Box>
        </Box>
        {/* цены на телефоне — под названием */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
          <PricePill label="Розн." value={p.retailPrice} strong />
          <PricePill label="Опт" value={p.wholesalePrice} note={`от ${p.wholesaleMinQty ?? 1} шт.`} />
        </Box>
      </Box>

      {/* Цены — компьютер */}
      <Box sx={{ gridArea: 'price', display: { xs: 'none', md: 'grid' }, gap: 0.75, justifyItems: 'start' }}>
        <PricePill label="Розница" value={p.retailPrice} strong />
        <PricePill label="Опт" value={p.wholesalePrice} note={`от ${p.wholesaleMinQty ?? 1} шт.`} />
      </Box>

      <Box sx={{ gridArea: 'stock', display: { xs: 'none', md: 'flex' } }}>
        <StockSwitch value={p.inStock} onChange={setInStock} />
      </Box>

      <Box sx={{ gridArea: 'actions', display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
        <Actions onView={onView} editLink={editLink} onDelete={onDelete} />
      </Box>

      {/* Нижняя полоса — телефон */}
      <Box
        sx={{
          gridArea: 'bar',
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          justifyContent: 'space-between',
          pt: 1.25,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <StockSwitch value={p.inStock} onChange={setInStock} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Actions onView={onView} editLink={editLink} onDelete={onDelete} />
        </Box>
      </Box>
    </Card>
  );
}

function Actions({ onView, editLink, onDelete }: { onView: () => void; editLink: string; onDelete: () => void }) {
  return (
    <>
      <Button
        size="small"
        variant="outlined"
        color="inherit"
        startIcon={<VisibilityRounded />}
        onClick={onView}
        sx={{ borderColor: 'divider', fontSize: 13, px: 1.25 }}
      >
        Смотреть
      </Button>
      <Tooltip title="Изменить">
        <IconButton component={RouterLink} to={editLink} aria-label="Изменить" size="small">
          <EditRounded fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Удалить">
        <IconButton onClick={onDelete} aria-label="Удалить" size="small" sx={{ '&:hover': { color: 'error.main' } }}>
          <DeleteOutlineRounded fontSize="small" />
        </IconButton>
      </Tooltip>
    </>
  );
}

/** Быстрый переключатель «в наличии» прямо в списке. */
function StockSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Tooltip title={value ? 'Нажмите, чтобы снять с наличия' : 'Нажмите, чтобы вернуть в наличие'}>
      <Box component="label" sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', userSelect: 'none', ml: -0.75 }}>
        <Switch size="small" checked={value} onChange={(e) => onChange(e.target.checked)} color="success" />
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: value ? 'success.main' : 'text.secondary', whiteSpace: 'nowrap' }}>
          {value ? 'В наличии' : 'Нет в наличии'}
        </Typography>
      </Box>
    </Tooltip>
  );
}
