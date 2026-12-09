import { useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AddRounded from '@mui/icons-material/AddRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import Inventory2Rounded from '@mui/icons-material/Inventory2Rounded';
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CURRENCY } from '../../config/site';
import { ApiError, errorText } from '../../api/client';
import { useAdminStore, useToast } from '../store';
import { ADMIN, digitsOnly } from '../utils';
import { suggestSku } from '../sku';
import { ConfirmDialog, EmptyState, PageHeader, SaveBar, Section } from '../components/ui';
import ImagesField from '../components/ImagesField';
import CategorySelect from '../components/CategorySelect';
import type { Product, ProductSpec, StoreId } from '../../types';

interface Form {
  storeId: StoreId | '';
  categoryId: string;
  name: string;
  sku: string;
  images: string[];
  description: string;
  specs: ProductSpec[];
  retailPrice: string;
  wholesalePrice: string;
  wholesaleMinQty: string;
  inStock: boolean;
  isNew: boolean;
}

type Errors = Partial<Record<keyof Form, string>>;

function toForm(p: Product): Form {
  return {
    storeId: p.storeId,
    categoryId: p.categoryId,
    name: p.name,
    sku: p.sku,
    images: p.images,
    description: p.description,
    specs: p.specs,
    retailPrice: p.retailPrice != null ? String(p.retailPrice) : '',
    wholesalePrice: p.wholesalePrice != null ? String(p.wholesalePrice) : '',
    wholesaleMinQty: String(p.wholesaleMinQty ?? 1),
    inStock: p.inStock,
    isNew: !!p.isNew,
  };
}

export default function ProductEditPage() {
  const { productId } = useParams();
  const isNew = !productId;
  const product = useAdminStore((s) => s.products.find((p) => p.id === productId));

  if (!isNew && !product) {
    return (
      <>
        <PageHeader title="Товар" back={`${ADMIN}/products`} />
        <EmptyState icon={<Inventory2Rounded />} title="Товар не найден" text="Возможно, его уже удалили" />
      </>
    );
  }
  // key — чтобы форма заполнялась заново при переходе к другому товару
  return <ProductForm key={productId ?? 'new'} product={product} />;
}

function ProductForm({ product }: { product?: Product }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const stores = useAdminStore((s) => s.stores);
  const categories = useAdminStore((s) => s.categories);
  const products = useAdminStore((s) => s.products);
  const saveProduct = useAdminStore((s) => s.saveProduct);
  const deleteProduct = useAdminStore((s) => s.deleteProduct);
  const showToast = useToast((s) => s.show);

  const [form, setForm] = useState<Form>(() =>
    product
      ? toForm(product)
      : {
          storeId: (params.get('store') as StoreId) ?? '',
          categoryId: params.get('category') ?? '',
          name: '',
          // артикул сразу, если категория пришла из адреса (кнопка «Добавить» в отфильтрованном списке)
          sku: suggestSku(categories.find((c) => c.id === params.get('category')), products),
          images: [],
          description: '',
          specs: [{ label: 'Бренд', value: '' }],
          retailPrice: '',
          wholesalePrice: '',
          wholesaleMinQty: '1',
          inStock: true,
          isNew: false,
        },
  );
  const [errors, setErrors] = useState<Errors>({});
  // новый товар: артикул подбирается сам по категории, пока его не поправили руками
  const [skuAuto, setSkuAuto] = useState(!product);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  // фото ещё загружаются — сохранять рано
  const [uploading, setUploading] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const storeCategories = categories.filter((c) => c.storeId === form.storeId);
  const retail = Number(form.retailPrice);
  const wholesale = Number(form.wholesalePrice);
  const wholesaleWarning = form.retailPrice && form.wholesalePrice && wholesale >= retail;
  const listLink = `${ADMIN}/products${product ? `?store=${product.storeId}` : ''}`;

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.storeId) e.storeId = 'Выберите магазин';
    if (!form.categoryId) e.categoryId = 'Выберите категорию';
    if (!form.name.trim()) e.name = 'Введите название';
    const sku = form.sku.trim();
    if (!sku) e.sku = 'Введите артикул';
    else if (products.some((p) => p.id !== product?.id && p.sku.toLowerCase() === sku.toLowerCase()))
      e.sku = 'Такой артикул уже есть у другого товара';
    if (!(retail > 0)) e.retailPrice = 'Укажите розничную цену';
    if (!(wholesale > 0)) e.wholesalePrice = 'Укажите оптовую цену';
    if (!(Number(form.wholesaleMinQty) >= 1)) e.wholesaleMinQty = 'Минимум 1 шт.';
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (saving) return;
    if (uploading) {
      showToast('Дождитесь загрузки фото');
      return;
    }
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      showToast('Проверьте поля, отмеченные красным');
      return;
    }
    setSaving(true);
    try {
      await saveProduct(
        {
      storeId: form.storeId as StoreId,
      categoryId: form.categoryId,
      name: form.name.trim(),
      sku: form.sku.trim(),
      images: form.images,
      description: form.description.trim(),
      specs: form.specs
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label && s.value),
      retailPrice: retail,
      wholesalePrice: wholesale,
      wholesaleMinQty: Number(form.wholesaleMinQty),
      inStock: form.inStock,
      isNew: form.isNew,
        },
        product?.id,
      );
      showToast(product ? 'Изменения сохранены' : 'Товар добавлен');
      navigate(`${ADMIN}/products?store=${form.storeId}`);
    } catch (err) {
      // ошибки сервера — у нужных полей; 409 — артикул занят
      if (err instanceof ApiError) {
        const fieldErrors: Errors = { ...(err.fields as Errors) };
        if (err.status === 409) fieldErrors.sku = err.message;
        if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      }
      showToast(errorText(err));
      setSaving(false);
    }
  };

  const setSpec = (index: number, patch: Partial<ProductSpec>) =>
    set(
      'specs',
      form.specs.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    );

  const priceInput = (key: 'retailPrice' | 'wholesalePrice' | 'wholesaleMinQty', label: string, unit: string) => (
    <TextField
      label={label}
      required
      value={form[key]}
      onChange={(e) => set(key, digitsOnly(e.target.value))}
      error={!!errors[key]}
      helperText={errors[key] ?? (key === 'wholesalePrice' && wholesaleWarning ? 'Оптовая цена обычно ниже розничной' : ' ')}
      slotProps={{
        htmlInput: { inputMode: 'numeric' },
        input: { endAdornment: <InputAdornment position="end">{unit}</InputAdornment> },
        formHelperText: key === 'wholesalePrice' && wholesaleWarning && !errors[key] ? { sx: { color: 'warning.dark' } } : undefined,
      }}
    />
  );

  return (
    <Box component="form" onSubmit={submit} noValidate>
      <PageHeader
        back={listLink}
        title={product ? 'Редактирование товара' : 'Новый товар'}
        subtitle={product ? `арт. ${product.sku}` : 'Заполните поля и нажмите «Сохранить»'}
        actions={
          product && (
            <Button color="error" startIcon={<DeleteOutlineRounded />} onClick={() => setConfirmDelete(true)}>
              Удалить
            </Button>
          )
        }
      />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1.35fr 1fr' }, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Section title="Основное">
            <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <TextField
                select
                label="Магазин"
                required
                value={form.storeId}
                onChange={(e) => {
                  set('storeId', e.target.value as StoreId);
                  set('categoryId', '');
                  if (skuAuto) set('sku', '');
                }}
                error={!!errors.storeId}
                helperText={errors.storeId ?? ' '}
              >
                {stores.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box component="img" src={s.icon} alt="" sx={{ width: 20, height: 20 }} />
                      {s.name}
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
              <CategorySelect
                label="Категория"
                required
                categories={storeCategories}
                stores={stores}
                value={form.categoryId}
                onChange={(id) => {
                  set('categoryId', id);
                  if (skuAuto) set('sku', suggestSku(categories.find((c) => c.id === id), products));
                }}
                disabled={!form.storeId}
                error={!!errors.categoryId}
                helperText={errors.categoryId ?? (form.storeId ? ' ' : 'Сначала выберите магазин')}
              />
              <TextField
                label="Название"
                required
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                error={!!errors.name}
                helperText={errors.name ?? ' '}
                sx={{ gridColumn: '1 / -1' }}
              />
              <TextField
                label="Артикул"
                required
                value={form.sku}
                onChange={(e) => {
                  set('sku', e.target.value.toUpperCase());
                  setSkuAuto(false);
                }}
                error={!!errors.sku}
                helperText={errors.sku ?? (skuAuto ? 'Создаётся сам по категории — можно изменить' : 'Код товара, по нему ищут в заказах')}
              />
            </Box>
          </Section>

          <Section title="Описание" hint="Пара предложений: для чего товар и чем хорош">
            <TextField
              multiline
              minRows={4}
              placeholder="Например: корректор осанки с жёсткими рёбрами вдоль позвоночника…"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </Section>

          <Section title="Характеристики" hint="Показываются таблицей на странице товара. Пустые строки не сохранятся">
            <Box sx={{ display: 'grid', gap: 1 }}>
              {form.specs.map((spec, i) => (
                <Box key={i} sx={{ display: 'grid', gap: 1, gridTemplateColumns: '1fr 1.3fr auto', alignItems: 'center' }}>
                  <TextField size="small" placeholder="Название" value={spec.label} onChange={(e) => setSpec(i, { label: e.target.value })} />
                  <TextField size="small" placeholder="Значение" value={spec.value} onChange={(e) => setSpec(i, { value: e.target.value })} />
                  <IconButton
                    size="small"
                    aria-label="Убрать строку"
                    onClick={() => set('specs', form.specs.filter((_, j) => j !== i))}
                  >
                    <CloseRounded fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
            <Button
              startIcon={<AddRounded />}
              onClick={() => set('specs', [...form.specs, { label: '', value: '' }])}
              sx={{ mt: 1.5 }}
            >
              Добавить строку
            </Button>
          </Section>
        </Box>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <Section title="Фото" hint="Первое фото — главное, его видно в каталоге">
            <ImagesField value={form.images} onChange={(images) => set('images', images)} onUploadingChange={setUploading} />
          </Section>

          <Section title="Цены" hint="Обе цены обязательны: товар продаётся и в рознице, и оптом">
            <Box sx={{ display: 'grid', gap: 1 }}>
              {priceInput('retailPrice', 'Розничная цена', CURRENCY)}
              <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: '1.4fr 1fr' }}>
                {priceInput('wholesalePrice', 'Оптовая цена', CURRENCY)}
                {priceInput('wholesaleMinQty', 'Опт от', 'шт.')}
              </Box>
            </Box>
          </Section>

          <Section title="Наличие и метки">
            <FormControlLabel
              control={<Switch checked={form.inStock} onChange={(e) => set('inStock', e.target.checked)} color="success" />}
              label={
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>{form.inStock ? 'В наличии' : 'Нет в наличии'}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {form.inStock ? 'Можно добавить в корзину' : 'Товар виден на сайте, но заказать нельзя'}
                  </Typography>
                </Box>
              }
            />
            <FormControlLabel
              sx={{ mt: 1.5 }}
              control={<Switch checked={form.isNew} onChange={(e) => set('isNew', e.target.checked)} color="warning" />}
              label={
                <Box>
                  <Typography sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Новинка
                    {form.isNew && <AutoAwesomeRounded sx={{ fontSize: 16, color: '#FF7A00' }} />}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Метка «Новинка» на сайте и место среди первых товаров каталога
                  </Typography>
                </Box>
              }
            />
          </Section>
        </Box>
      </Box>

      <SaveBar>
        <Button color="inherit" onClick={() => navigate(listLink)}>
          Отмена
        </Button>
        <Button type="submit" variant="contained" disabled={saving} sx={{ px: 4 }}>
          {saving ? 'Сохраняем…' : uploading ? 'Загружаем фото…' : 'Сохранить'}
        </Button>
      </SaveBar>

      {product && (
        <ConfirmDialog
          open={confirmDelete}
          title="Удалить товар?"
          text={`«${product.name}» пропадёт с сайта. Отменить это будет нельзя.`}
          onClose={() => setConfirmDelete(false)}
          onConfirm={async () => {
            await deleteProduct(product.id);
            showToast('Товар удалён');
            navigate(listLink, { replace: true });
          }}
        />
      )}
    </Box>
  );
}
