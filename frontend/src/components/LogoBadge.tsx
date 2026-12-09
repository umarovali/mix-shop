import { Box } from '@mui/material';
import BrandIcon from './BrandIcon';

interface Props {
  /** картинка логотипа; без неё — фирменная иконка MixShop (сюда же прилетает иконка из заставки) */
  src?: string;
  /** число или размеры по ширине экрана: { xs: 64, md: 96 } */
  size: number | { xs?: number; sm?: number; md?: number; lg?: number };
}

/** Логотип в белом круге с тенью — хорошо читается на любом цветном фоне. */
export default function LogoBadge({ src, size }: Props) {
  const inner = { width: '78%', height: '78%' };
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        bgcolor: '#FFFFFF',
        display: 'grid',
        placeItems: 'center',
        boxShadow: '0 8px 24px rgba(0,0,0,.18)',
        position: 'relative',
      }}
    >
      {src ? (
        <Box component="img" src={src} alt="" sx={{ ...inner, objectFit: 'contain' }} />
      ) : (
        // у встроенной иконки поля обрезаны (viewBox 50..950), поэтому чуть меньше картинки
        <BrandIcon size="70%" data-brand-target="" />
      )}
    </Box>
  );
}
