import type { Banner } from '../types';

// Сайт и админка эти данные больше не используют: всё приходит с сервера (backend/).
// Файлы нужны только для начального заполнения базы: backend/prisma/seed.ts (npm run db:seed).
export const BANNERS: Banner[] = [
  {
    id: 'b-sport-q6',
    storeId: 'sport',
    image: '/products/treadmill-q6-photo.jpg',
    title: 'Скидки до 15% на беговые дорожки',
    subtitle: 'Складные модели для дома — доставка по Бишкеку',
    link: '/store/sport/catalog',
    active: true,
  },
];
