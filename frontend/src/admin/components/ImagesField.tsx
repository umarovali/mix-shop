import { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress, IconButton, Tooltip, Typography } from '@mui/material';
import AddPhotoAlternateRounded from '@mui/icons-material/AddPhotoAlternateRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import StarRounded from '@mui/icons-material/StarRounded';
import StarBorderRounded from '@mui/icons-material/StarBorderRounded';
import { errorText } from '../../api/client';
import { uploadImage, useToast } from '../store';

const tileSx = {
  position: 'relative',
  aspectRatio: '1 / 1',
  borderRadius: '14px',
  overflow: 'hidden',
} as const;

interface Props {
  value: string[];
  onChange: (images: string[]) => void;
  /** true, пока фото загружаются на сервер — форма не даёт сохранить */
  onUploadingChange?: (uploading: boolean) => void;
}

/**
 * Фото товара: первое — главное (на карточке в каталоге).
 * Выбранные файлы сразу загружаются на сервер (он сжимает их), в товар попадают их адреса.
 */
export default function ImagesField({ value, onChange, onUploadingChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const showToast = useToast((s) => s.show);
  const [pending, setPending] = useState(0);
  // загрузка идёт дольше рендера — добавляем к актуальному списку, а не к тому, что был при выборе
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => onUploadingChange?.(pending > 0), [pending, onUploadingChange]);

  const upload = async (files: FileList | null) => {
    const list = files ? [...files].filter((f) => f.type.startsWith('image/')) : [];
    if (!list.length) return;
    setPending((n) => n + list.length);
    // по одному — порядок фото совпадает с порядком выбора
    for (const file of list) {
      try {
        const url = await uploadImage(file, 'product');
        latest.current = [...latest.current, url];
        onChange(latest.current);
      } catch (e) {
        showToast(`${file.name}: ${errorText(e)}`);
      } finally {
        setPending((n) => n - 1);
      }
    }
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))' }}>
      {value.map((src, i) => (
        <Box key={src + i} sx={{ ...tileSx, bgcolor: '#F3F4F8', '&:hover .tile-actions': { opacity: 1 } }}>
          <Box component="img" src={src} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {i === 0 && (
            <Box
              sx={{
                position: 'absolute',
                left: 6,
                top: 6,
                px: 0.75,
                py: 0.25,
                borderRadius: '6px',
                bgcolor: 'rgba(22,22,29,.75)',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              Главное
            </Box>
          )}
          <Box
            className="tile-actions"
            sx={{
              position: 'absolute',
              right: 4,
              bottom: 4,
              display: 'flex',
              gap: 0.5,
              // на телефоне наведения нет — кнопки видны всегда
              opacity: { xs: 1, md: 0 },
              transition: 'opacity .2s',
              '& .MuiIconButton-root': { bgcolor: 'rgba(255,255,255,.92)', '&:hover': { bgcolor: '#FFFFFF' } },
            }}
          >
            {i > 0 && (
              <Tooltip title="Сделать главным">
                <IconButton size="small" onClick={() => onChange([src, ...value.filter((_, j) => j !== i)])}>
                  <StarBorderRounded fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {i === 0 && value.length > 1 && (
              <IconButton size="small" disabled sx={{ color: '#F5A623 !important' }}>
                <StarRounded fontSize="small" />
              </IconButton>
            )}
            <Tooltip title="Убрать фото">
              <IconButton size="small" color="error" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                <DeleteOutlineRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      ))}

      {/* загружаются */}
      {Array.from({ length: pending }, (_, i) => (
        <Box key={`pending-${i}`} sx={{ ...tileSx, bgcolor: '#F3F4F8', display: 'grid', placeItems: 'center' }}>
          <CircularProgress size={28} aria-label="Фото загружается" />
        </Box>
      ))}

      <Box
        component="button"
        type="button"
        onClick={() => input.current?.click()}
        sx={{
          ...tileSx,
          border: '2px dashed',
          borderColor: 'divider',
          bgcolor: 'transparent',
          color: 'text.secondary',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          font: 'inherit',
          transition: 'border-color .2s, color .2s, background-color .2s',
          '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: '#FFF7F7' },
        }}
      >
        <AddPhotoAlternateRounded />
        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Добавить</Typography>
      </Box>

      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void upload(e.target.files);
          e.target.value = '';
        }}
      />
    </Box>
  );
}
