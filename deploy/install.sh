#!/usr/bin/env bash
# MixShop — установка и обновление на VDS (Ubuntu + nginx + PostgreSQL + PM2, всё уже стоит).
#
# Первый запуск: база данных, настройки, сборка, запуск, nginx, создание админа.
# Повторный запуск — обновление: свежий код из GitHub, сборка, перезапуск. База и фото не трогаются.
#
#   curl -fsSL https://raw.githubusercontent.com/umarovali/mix-shop/vds-deploy/deploy/install.sh -o /root/mixshop-install.sh
#   bash /root/mixshop-install.sh
#
# Другие проекты на сервере не затрагиваются: свои папка, база, порт, процесс PM2 и файл nginx.
set -euo pipefail

APP_DIR=/var/www/mix-shop               # код из git
DATA_DIR=/var/www/mix-shop-data         # настройки (.env) и загруженные фото — вне папки с кодом
BRANCH=${BRANCH:-vds-deploy}
REPO=https://github.com/umarovali/mix-shop.git
PORT=3005
DB_NAME=mixshop
DB_USER=mixshop
PM2_NAME=mixshop-api
NGINX_CONF=/etc/nginx/conf.d/mix-shop.conf
SERVER_NAMES="mix-shop.site www.mix-shop.site opt.mix-shop.site"
ADMIN_PHONE="+996 559 03 40 34"

# медленная или нестабильная сеть до registry.npmjs.org: больше попыток и дольше ждать ответа
export npm_config_fetch_retries=6
export npm_config_fetch_retry_mintimeout=20000
export npm_config_fetch_retry_maxtimeout=180000
export npm_config_fetch_timeout=900000
# памяти на сервере мало (другие проекты рядом): меньше одновременных загрузок и предел памяти для npm
export npm_config_maxsockets=${NPM_SOCKETS:-3}
NPM_HEAP_MB=${NPM_HEAP_MB:-320}

# npm ci только если пакеты изменились: отметка с хешем package-lock.json лежит в node_modules.
# Если система убила npm из-за нехватки памяти (код 137) — на время установки останавливаем
# только свой сервер MixShop (шаг 5 запустит его снова) и пробуем экономнее.
npm_ci() {
  local stamp=node_modules/.mixshop-lock-hash hash rc
  hash=$(sha256sum package-lock.json | cut -d' ' -f1)
  if [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$hash" ]; then
    echo "Пакеты не менялись — установка не нужна"
    return 0
  fi
  for attempt in 1 2 3; do
    rc=0
    NODE_OPTIONS="--max-old-space-size=$NPM_HEAP_MB" npm ci --no-audit --no-fund --prefer-offline || rc=$?
    if [ "$rc" -eq 0 ]; then
      echo "$hash" > "$stamp"
      return 0
    fi
    if [ "$rc" -eq 137 ]; then
      echo "npm: не хватило оперативной памяти (попытка $attempt из 3)"
      free -m | sed -n 2p
      if pm2 describe "$PM2_NAME" 2>/dev/null | grep -q online; then
        echo "Останавливаю на время установки свой сервер $PM2_NAME, чтобы освободить память (сайт недоступен пару минут)"
        pm2 stop "$PM2_NAME" >/dev/null
      fi
      export npm_config_maxsockets=1
    else
      echo "npm: ошибка (код $rc, попытка $attempt из 3) — часто это обрыв сети"
    fi
    echo "Повторяю через 15 секунд…"
    sleep 15
  done
  fail "не удалось установить пакеты npm. Память: $(free -m | awk 'NR==2{print $7}') МБ свободно. Сеть: curl -I https://registry.npmjs.org/"
}

step() { printf '\n\033[1;31m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;41m ОШИБКА \033[0m %s\n' "$*"; exit 1; }
pg() { runuser -u postgres -- psql -v ON_ERROR_STOP=1 -At "$@"; }

for c in git node npm pm2 nginx psql openssl curl; do
  command -v "$c" >/dev/null || fail "не найдена программа $c"
done
if ss -tln | grep -q ":$PORT " && ! pm2 describe "$PM2_NAME" >/dev/null 2>&1; then
  fail "порт $PORT занят другим приложением — поменяйте PORT в начале скрипта"
fi

# ---------------------------------------------------------------------------
step "1/7 Код из GitHub (ветка $BRANCH)"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" fetch --depth 1 origin "$BRANCH"
  git -C "$APP_DIR" reset --hard "origin/$BRANCH"
else
  git clone --depth 1 -b "$BRANCH" "$REPO" "$APP_DIR"
fi
git -C "$APP_DIR" log --oneline -1
mkdir -p "$DATA_DIR/uploads"

# ---------------------------------------------------------------------------
step "2/7 База данных и настройки"
if [ ! -f "$DATA_DIR/backend.env" ]; then
  DB_PASS=$(openssl rand -hex 24)
  JWT_SECRET=$(openssl rand -base64 48 | tr -d '\n')
  if [ "$(pg -c "SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'")" = "1" ]; then
    pg -c "ALTER ROLE $DB_USER LOGIN PASSWORD '$DB_PASS'" >/dev/null
  else
    pg -c "CREATE ROLE $DB_USER LOGIN PASSWORD '$DB_PASS'" >/dev/null
  fi
  if [ "$(pg -c "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'")" != "1" ]; then
    runuser -u postgres -- createdb -O "$DB_USER" "$DB_NAME"
  fi
  cat > "$DATA_DIR/backend.env" <<ENV
NODE_ENV=production
DATABASE_URL="postgresql://$DB_USER:$DB_PASS@127.0.0.1:5432/$DB_NAME"
JWT_SECRET="$JWT_SECRET"
PORT=$PORT
CORS_ORIGINS="https://mix-shop.site,https://www.mix-shop.site,https://opt.mix-shop.site"
UPLOAD_DIR="$DATA_DIR/uploads"
ENV
  chmod 600 "$DATA_DIR/backend.env"
  echo "Создана база $DB_NAME и файл настроек $DATA_DIR/backend.env"
else
  echo "Настройки уже есть — оставляю как есть"
fi
ln -sf "$DATA_DIR/backend.env" "$APP_DIR/backend/.env"

# ---------------------------------------------------------------------------
step "3/7 Сервер (backend): установка, миграции, сборка"
cd "$APP_DIR/backend"
npm_ci
npx prisma migrate deploy
npm run build
if [ ! -f "$DATA_DIR/.stores-seeded" ]; then
  # только три магазина (Plus, Sport, Med) — без тестовых товаров, категорий и баннеров
  SEED_ONLY_STORES=1 npx prisma db seed
  touch "$DATA_DIR/.stores-seeded"
fi

# ---------------------------------------------------------------------------
step "4/7 Сайт (frontend): сборка"
cd "$APP_DIR/frontend"
npm_ci
if ! npm run build; then
  echo "Повторная установка пакетов и сборка…"
  rm -rf node_modules
  npm install --no-audit --no-fund --no-package-lock
  npm run build
fi

# ---------------------------------------------------------------------------
step "5/7 Запуск через PM2 ($PM2_NAME, порт $PORT)"
cd "$APP_DIR/backend"
if pm2 describe "$PM2_NAME" >/dev/null 2>&1; then
  # restart, а не reload: процесс мог быть остановлен ради памяти при установке пакетов
  pm2 restart "$PM2_NAME" --update-env
else
  pm2 start dist/main.js --name "$PM2_NAME" --cwd "$APP_DIR/backend" --time
fi
pm2 save
# автозапуск PM2 после перезагрузки сервера (если ещё не включён)
systemctl is-enabled pm2-root >/dev/null 2>&1 || pm2 startup systemd -u root --hp /root >/dev/null

ok=""
for _ in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:$PORT/api/stores" >/dev/null; then ok=1; break; fi
  sleep 1
done
[ -n "$ok" ] || { pm2 logs "$PM2_NAME" --lines 40 --nostream; fail "сервер не ответил — журнал выше"; }
echo "Сервер отвечает"

# ---------------------------------------------------------------------------
step "6/7 Nginx ($NGINX_CONF)"
cat > "$NGINX_CONF" <<NGINX
# MixShop — создано deploy/install.sh
server {
    listen 80;
    listen [::]:80;
    server_name $SERVER_NAMES;

    # настоящий IP покупателя, который передаёт прокси хостинга
    set_real_ip_from 10.0.0.0/8;
    set_real_ip_from 172.16.0.0/12;
    set_real_ip_from 192.168.0.0/16;
    real_ip_header X-Forwarded-For;
    real_ip_recursive on;

    root $APP_DIR/frontend/dist;
    index index.html;
    client_max_body_size 20m;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml text/xml;

    location /api/ {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$http_x_forwarded_proto;
    }

    # фото товаров и баннеров
    location /uploads/ {
        alias $DATA_DIR/uploads/;
        expires 365d;
        add_header Cache-Control "public, immutable";
        try_files \$uri =404;
    }

    # файлы сборки с хешем в имени — можно кешировать навсегда
    location /assets/ {
        expires 365d;
        add_header Cache-Control "public, immutable";
        try_files \$uri =404;
    }

    # все адреса сайта и админки отдаём index.html — дальше работает React Router
    location / {
        try_files \$uri \$uri/ /index.html;
    }
    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
NGINX
if ! nginx -t 2>&1; then
  mv "$NGINX_CONF" "$NGINX_CONF.broken"
  fail "конфиг nginx с ошибкой — отключил его (остальные сайты работают), файл: $NGINX_CONF.broken"
fi
systemctl reload nginx
echo "Nginx перезагружен"

# ---------------------------------------------------------------------------
step "7/7 Администратор"
admins=$(pg -d "$DB_NAME" -c 'SELECT count(*) FROM "Admin"')
if [ "$admins" = "0" ]; then
  echo "Придумайте пароль для входа в админку (номер $ADMIN_PHONE)."
  echo "При вводе символы не видны — это нормально."
  cd "$APP_DIR/backend"
  npm run --silent admin:set -- --phone "$ADMIN_PHONE"
else
  echo "Админ уже создан. Сбросить пароль: cd $APP_DIR/backend && npm run admin:set -- --phone \"$ADMIN_PHONE\""
fi

# ---------------------------------------------------------------------------
step "Проверка"
title=$(curl -s -H "Host: mix-shop.site" http://127.0.0.1/ | grep -o '<title>[^<]*' | sed 's/<title>//')
stores=$(curl -s -H "Host: mix-shop.site" http://127.0.0.1/api/stores | grep -o '"id"' | wc -l)
echo "Сайт:      ${title:-НЕ ОТВЕЧАЕТ}"
echo "Магазинов: $stores"
pm2 list
printf '\n\033[1;32mГОТОВО.\033[0m Сайт заработает по адресу http://mix-shop.site, когда домен будет привязан к этому серверу.\n'
