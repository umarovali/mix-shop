import { Box, CircularProgress } from '@mui/material';

/** Метка конца списка для бесконечной прокрутки; пока есть ещё — маленький индикатор. */
export default function InfiniteSentinel({ sentinelRef, hasMore }: { sentinelRef: (el: HTMLElement | null) => void; hasMore: boolean }) {
  if (!hasMore) return null;
  return (
    <Box ref={sentinelRef} sx={{ display: 'grid', placeItems: 'center', py: 3 }}>
      <CircularProgress size={26} thickness={5} aria-label="Загружаем ещё" />
    </Box>
  );
}
