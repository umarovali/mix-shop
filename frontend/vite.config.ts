import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// API и загруженные картинки — с бэкенда (backend/, порт 3000).
// Для браузера это тот же адрес, что и сайт: не нужен CORS, а /uploads/... в товарах просто работает.
// На хостинге то же самое делает прокси (правила в netlify.toml или nginx).
const backend = process.env.BACKEND_URL ?? 'http://localhost:3000'
const proxy = {
  '/api': { target: backend, changeOrigin: true },
  '/uploads': { target: backend, changeOrigin: true },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
