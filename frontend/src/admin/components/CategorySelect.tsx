import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { CategoryBadge } from './Thumb';
import { normalize } from '../utils';
import type { Category, Store } from '../../types';

interface Props {
  /** категории, из которых выбираем (одного магазина или всех) */
  categories: Category[];
  stores: Store[];
  /** id категории, '' — ничего не выбрано */
  value: string;
  onChange: (id: string) => void;
  /** число товаров рядом с названием */
  counts?: Record<string, number>;
  label?: string;
  placeholder?: string;
  size?: 'small' | 'medium';
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}

/** Выбор категории: иконки, поиск по названию, группы по магазинам (если категорий из нескольких магазинов). */
export default function CategorySelect({
  categories,
  stores,
  value,
  onChange,
  counts,
  label,
  placeholder = 'Найти категорию',
  size,
  required,
  disabled,
  error,
  helperText,
}: Props) {
  const storeOf = (c: Category) => stores.find((s) => s.id === c.storeId);
  const storeIndex = (c: Category) => stores.findIndex((s) => s.id === c.storeId);

  // для группировки категории одного магазина должны идти подряд — в порядке магазинов
  const options = [...categories].sort((a, b) => storeIndex(a) - storeIndex(b));
  const grouped = new Set(categories.map((c) => c.storeId)).size > 1;
  const selected = categories.find((c) => c.id === value) ?? null;
  const small = size === 'small';

  return (
    <Autocomplete
      options={options}
      value={selected}
      onChange={(_, c) => onChange(c?.id ?? '')}
      disabled={disabled}
      size={size}
      autoHighlight
      noOptionsText="Ничего не найдено"
      clearText="Сбросить"
      openText="Открыть"
      closeText="Закрыть"
      getOptionLabel={(c) => c.name}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      groupBy={grouped ? (c) => storeOf(c)?.name ?? '' : undefined}
      filterOptions={(list, { inputValue }) => {
        const q = normalize(inputValue);
        return q ? list.filter((c) => normalize(c.name).includes(q)) : list;
      }}
      renderGroup={(params) => {
        const store = stores.find((s) => s.name === params.group);
        return (
          <li key={params.key}>
            <Box
              sx={{
                position: 'sticky',
                top: -8,
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 1,
                bgcolor: 'background.paper',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '.04em',
                textTransform: 'uppercase',
                color: store?.colors.primary ?? 'text.secondary',
              }}
            >
              {store && <Box component="img" src={store.icon} alt="" sx={{ width: 18, height: 18 }} />}
              {params.group}
            </Box>
            <Box component="ul" sx={{ p: 0 }}>
              {params.children}
            </Box>
          </li>
        );
      }}
      renderOption={({ key, ...props }, c, { selected: isSelected }) => (
        <Box
          component="li"
          key={key}
          {...props}
          sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: '6px !important', fontWeight: isSelected ? 700 : 500 }}
        >
          <CategoryBadge icon={c.icon} store={storeOf(c)} size={30} />
          <Typography sx={{ flex: 1, fontSize: 14, fontWeight: 'inherit' }}>{c.name}</Typography>
          {counts && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {counts[c.id] ?? 0}
            </Typography>
          )}
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={selected ? undefined : placeholder}
          required={required}
          error={error}
          helperText={helperText}
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              startAdornment: selected ? (
                <Box sx={{ display: 'flex', ml: 0.5, mr: 0.25 }}>
                  <CategoryBadge icon={selected.icon} store={storeOf(selected)} size={small ? 24 : 28} />
                </Box>
              ) : (
                <SearchRounded fontSize="small" sx={{ ml: 0.75, color: 'text.secondary' }} />
              ),
            },
          }}
        />
      )}
      slotProps={{
        // на телефоне поле узкое — список шире поля, чтобы названия помещались
        popper: { placement: 'bottom-start', sx: { minWidth: 'min(320px, calc(100vw - 32px))' } },
        paper: { sx: { borderRadius: '14px', boxShadow: '0 12px 32px rgba(20,20,43,.16)', mt: 0.5 } },
        listbox: { sx: { maxHeight: 360 } },
      }}
    />
  );
}
