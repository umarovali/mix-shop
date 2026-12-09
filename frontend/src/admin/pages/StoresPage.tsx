import { Box, Card, CardActionArea, Typography } from '@mui/material';
import EditRounded from '@mui/icons-material/EditRounded';
import { Link as RouterLink } from 'react-router-dom';
import LogoBadge from '../../components/LogoBadge';
import Decor from '../../components/Decor';
import { enter, stagger } from '../../utils/animations';
import { useAdminStore } from '../store';
import { ADMIN } from '../utils';
import { PageHeader } from '../components/ui';

export default function StoresPage() {
  const stores = useAdminStore((s) => s.stores);
  const products = useAdminStore((s) => s.products);
  const categories = useAdminStore((s) => s.categories);
  const banners = useAdminStore((s) => s.banners);

  return (
    <>
      <PageHeader title="Магазины" subtitle="Названия, описания, логотипы и рекламные баннеры" />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {stores.map((store, i) => {
          const stats = [
            { label: 'товаров', value: products.filter((p) => p.storeId === store.id).length },
            { label: 'категорий', value: categories.filter((c) => c.storeId === store.id).length },
            { label: 'баннеров', value: banners.filter((b) => b.storeId === store.id && b.active).length },
          ];
          return (
            <Card key={store.id} sx={{ borderRadius: '22px', ...enter(stagger(i, 0.05, 0.08)) }}>
              <CardActionArea component={RouterLink} to={`${ADMIN}/stores/${store.id}`} sx={{ height: '100%' }}>
                <Box
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    backgroundImage: store.colors.hero,
                    color: '#FFFFFF',
                    p: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <Decor accent={store.id === 'plus' ? 'rgba(232,20,27,.55)' : 'rgba(255,255,255,.14)'} />
                  <LogoBadge src={store.icon} size={64} />
                  <Box sx={{ position: 'relative', minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800, fontSize: 19 }}>{store.name}</Typography>
                    <Typography sx={{ fontSize: 13, opacity: 0.85 }}>{store.tagline}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', p: 2, pb: 1 }}>
                  {stats.map((s) => (
                    <Box key={s.label} sx={{ textAlign: 'center' }}>
                      <Typography sx={{ fontWeight: 800, fontSize: 20 }}>{s.value}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {s.label}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <Box
                  sx={{
                    m: 2,
                    mt: 1,
                    py: 1,
                    borderRadius: '12px',
                    bgcolor: store.colors.soft,
                    color: store.colors.primary,
                    fontWeight: 600,
                    fontSize: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                  }}
                >
                  <EditRounded sx={{ fontSize: 18 }} /> Редактировать
                </Box>
              </CardActionArea>
            </Card>
          );
        })}
      </Box>
    </>
  );
}
