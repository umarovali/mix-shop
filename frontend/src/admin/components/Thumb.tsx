import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { getCategoryIcon } from '../../config/categoryIcons';
import type { Store } from '../../types';

interface Props {
  src?: string;
  store?: Store;
  /** ключ иконки категории — показывается, если фото нет */
  icon?: string;
  size?: number;
}

/** Маленькое квадратное фото товара. Без фото — иконка категории в цветах магазина. */
export default function Thumb({ src, store, icon, size = 56 }: Props) {
  const Icon = getCategoryIcon(icon);
  const primary = store?.colors.primary ?? '#9A9AA6';

  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${Math.round(size / 4.5)}px`,
        overflow: 'hidden',
        bgcolor: store?.colors.soft ?? '#F3F4F8',
        display: 'grid',
        placeItems: 'center',
        color: alpha(primary, 0.75),
        '& svg': { fontSize: size * 0.46 },
      }}
    >
      {src ? (
        <Box component="img" src={src} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <Icon />
      )}
    </Box>
  );
}

/** Значок категории на цветной плашке магазина. */
export function CategoryBadge({ icon, store, size = 44 }: { icon?: string; store?: Store; size?: number }) {
  const Icon = getCategoryIcon(icon);
  const primary = store?.colors.primary ?? '#676773';
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${Math.round(size / 3.2)}px`,
        display: 'grid',
        placeItems: 'center',
        color: '#FFFFFF',
        backgroundImage: store?.colors.gradient ?? 'none',
        bgcolor: primary,
        boxShadow: `0 6px 14px ${alpha(primary, 0.28)}`,
        '& svg': { fontSize: size * 0.5 },
      }}
    >
      <Icon />
    </Box>
  );
}
