import { useState } from 'react';
import {
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import CloseRounded from '@mui/icons-material/CloseRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded';
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded';
import { Link as RouterLink } from 'react-router-dom';
import { formatPrice } from '../../utils/format';
import { getCategoryIcon } from '../../config/categoryIcons';
import { ADMIN } from '../utils';
import { useToast } from '../store';
import Thumb from './Thumb';
import type { Category, Product, Store } from '../../types';

interface Props {
  product: Product;
  store?: Store;
  category?: Category;
  onClose: () => void;
}

/** Просмотр товара в админке: крупные фото, цены, описание, характеристики — чтобы узнать товар, не открывая форму. */
export default function ProductPreview({ product: p, store, category, onClose }: Props) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const showToast = useToast((s) => s.show);
  const [index, setIndex] = useState(0);
  const image = p.images[Math.min(index, p.images.length - 1)];
  const primary = store?.colors.primary ?? '#676773';
  const CategoryIcon = getCategoryIcon(category?.icon);

  const copySku = async () => {
    try {
      await navigator.clipboard.writeText(p.sku);
      showToast(`Артикул ${p.sku} скопирован`);
    } catch {
      /* буфер обмена недоступен — ничего страшного */
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: fullScreen ? 0 : '22px', overflow: 'hidden' } } }}
    >
      <IconButton
        onClick={onClose}
        aria-label="Закрыть"
        sx={{
          position: 'absolute',
          right: 10,
          top: 10,
          zIndex: 2,
          bgcolor: 'rgba(255,255,255,.9)',
          boxShadow: '0 2px 8px rgba(0,0,0,.12)',
          '&:hover': { bgcolor: '#FFFFFF' },
        }}
      >
        <CloseRounded />
      </IconButton>

      <DialogContent sx={{ p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        {/* Фото */}
        <Box sx={{ bgcolor: '#F6F6F9', p: { xs: 2, md: 2.5 } }}>
          <Box
            sx={{
              aspectRatio: '1 / 1',
              borderRadius: '18px',
              overflow: 'hidden',
              bgcolor: '#FFFFFF',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {image ? (
              <Box component="img" src={image} alt={p.name} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                <Thumb store={store} icon={category?.icon} size={96} />
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Фото нет
                </Typography>
              </Box>
            )}
          </Box>
          {p.images.length > 1 && (
            <Box sx={{ display: 'flex', gap: 1, mt: 1.5, overflowX: 'auto', pb: 0.5 }}>
              {p.images.map((src, i) => (
                <ButtonBase
                  key={src + i}
                  onClick={() => setIndex(i)}
                  sx={{
                    width: 60,
                    height: 60,
                    flexShrink: 0,
                    borderRadius: '12px',
                    overflow: 'hidden',
                    outline: '2px solid',
                    outlineColor: i === index ? primary : 'transparent',
                    outlineOffset: 2,
                  }}
                >
                  <Box component="img" src={src} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </ButtonBase>
              ))}
            </Box>
          )}
        </Box>

        {/* Данные */}
        <Box sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <Box sx={{ pr: { md: 5 } }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mb: 1 }}>
              {store && (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12, fontWeight: 700, color: primary }}>
                  <Box component="img" src={store.icon} alt="" sx={{ width: 18, height: 18 }} />
                  {store.name}
                </Box>
              )}
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 0.75,
                  py: 0.15,
                  borderRadius: '6px',
                  bgcolor: alpha(primary, 0.08),
                  color: primary,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <CategoryIcon sx={{ fontSize: 14 }} />
                {category?.name ?? 'Без категории'}
              </Box>
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 20, md: 22 }, lineHeight: 1.25 }}>{p.name}</Typography>
            <ButtonBase
              onClick={() => void copySku()}
              sx={{ mt: 1, gap: 0.75, px: 1, py: 0.25, borderRadius: '8px', bgcolor: '#F3F4F8', color: 'text.secondary' }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 700, fontFamily: 'ui-monospace, Consolas, monospace' }}>
                арт. {p.sku}
              </Typography>
              <ContentCopyRounded sx={{ fontSize: 14 }} />
            </ButtonBase>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            <Box sx={{ p: 1.5, borderRadius: '14px', bgcolor: '#F6F6F9' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Розница
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 20 }}>{p.retailPrice != null ? formatPrice(p.retailPrice) : '—'}</Typography>
            </Box>
            <Box sx={{ p: 1.5, borderRadius: '14px', bgcolor: '#F6F6F9' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Опт · от {p.wholesaleMinQty ?? 1} шт.
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 20 }}>{p.wholesalePrice != null ? formatPrice(p.wholesalePrice) : '—'}</Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              alignItems: 'center',
              gap: 0.75,
              px: 1.25,
              py: 0.5,
              borderRadius: '999px',
              fontSize: 13,
              fontWeight: 700,
              bgcolor: p.inStock ? '#E4F5EC' : '#EEEEF2',
              color: p.inStock ? '#17804A' : '#62626E',
              '&::before': { content: '""', width: 7, height: 7, borderRadius: '50%', bgcolor: 'currentColor' },
            }}
          >
            {p.inStock ? 'В наличии' : 'Нет в наличии'}
          </Box>

          {p.description && (
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 0.5 }}>Описание</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>
                {p.description}
              </Typography>
            </Box>
          )}

          {p.specs.length > 0 && (
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 0.75 }}>Характеристики</Typography>
              <Box sx={{ borderRadius: '12px', overflow: 'hidden', border: 1, borderColor: 'divider' }}>
                {p.specs.map((s, i) => (
                  <Box
                    key={s.label + i}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1.3fr',
                      gap: 1,
                      px: 1.5,
                      py: 0.9,
                      fontSize: 13,
                      bgcolor: i % 2 ? '#FFFFFF' : '#FAFAFC',
                    }}
                  >
                    <Box sx={{ color: 'text.secondary' }}>{s.label}</Box>
                    <Box sx={{ fontWeight: 600 }}>{s.value}</Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 1, mt: 'auto', pt: 1, flexWrap: 'wrap' }}>
            <Button component={RouterLink} to={`${ADMIN}/products/${p.id}`} variant="contained" startIcon={<EditRounded />} sx={{ flex: 1 }}>
              Изменить
            </Button>
            <Button
              component="a"
              href={`/store/${p.storeId}/product/${p.id}`}
              target="_blank"
              variant="outlined"
              color="inherit"
              startIcon={<OpenInNewRounded />}
              sx={{ flex: 1, borderColor: 'divider' }}
            >
              На сайте
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
