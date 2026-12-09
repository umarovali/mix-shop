# Mix Shop — бэкенд

NestJS 12 + PostgreSQL + Prisma 7. Отдаёт сайту магазины, категории, товары и баннеры; админке — то же плюс изменение, загрузку картинок и вход суперадмина.

Заказов в базе нет: покупатель отправляет заказ сообщением в WhatsApp.

## Запуск для разработки

```bash
npm install
npm run db:start        # база разработки: D:\dev-data\mixshop-pg, порт 5433
npm run db:migrate      # применить миграции
npm run db:seed         # магазины, категории, 390 тестовых товаров
npm run admin:set -- --phone "+996 559 03 40 34"   # создать суперадмина (пароль спросит)
npm run start:dev       # http://localhost:3000/api
```

Настройки — в `.env` (образец: `.env.example`).

## API

Все адреса начинаются с `/api`. Чтение открыто для сайта, изменение — только после входа (`Authorization: Bearer <токен>`).

| Метод | Адрес | Доступ | Что делает |
| --- | --- | --- | --- |
| POST | `/auth/login` | все | `{ phone, password }` → `{ accessToken, expiresIn }`. Не больше 5 попыток в минуту |
| GET | `/auth/me` | админ | `{ phone, role }` |
| POST | `/auth/password` | админ | `{ currentPassword, newPassword }` → новый токен; старые перестают действовать |
| GET | `/stores` | все | три магазина |
| PATCH | `/stores/:id` | админ | название, подпись, описание, логотипы |
| GET | `/categories?store=med` | все | категории по порядку |
| POST / PATCH / DELETE | `/categories`, `/categories/:id` | админ | категорию с товарами удалить нельзя (409) |
| PUT | `/categories/order` | админ | `{ storeId, ids }` — новый порядок |
| GET | `/products?store=&category=` | все | товары |
| GET | `/products/:id` | все | один товар |
| POST / PATCH / DELETE | `/products`, `/products/:id` | админ | обе цены обязательны, артикул уникален (409) |
| GET | `/banners?store=sport` | все | только включённые баннеры |
| GET | `/banners/all?store=sport` | админ | все баннеры |
| POST / PATCH / DELETE | `/banners`, `/banners/:id` | админ | |
| POST | `/uploads?kind=product\|banner\|logo` | админ | картинка в поле `file` → `{ url }`, сжимается в WebP |

Загруженные картинки отдаются по адресу `/uploads/...` (без `/api`).

Ошибки: `{ statusCode, message, error }`, при неверных полях `message` — список строк вида `"retailPrice: Укажите цену"`.

## Пароль суперадмина

Суперадмин один, вход по номеру телефона. Пароль меняется в админке (Профиль). Если забыли — на сервере:

```bash
npm run admin:set -- --phone "+996 559 03 40 34"
```

## Проверки

```bash
npm test           # модульные тесты
npm run test:e2e   # нужна запущенная база с начальными данными
npm run lint
```
