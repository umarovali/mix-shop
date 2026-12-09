import { z } from 'zod';

/** Переменные окружения. Ошибка — приложение не стартует и пишет, что не так. */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1, 'укажите адрес базы'),
  JWT_SECRET: z
    .string()
    .refine((s) => Buffer.byteLength(s) >= 32, 'нужно минимум 32 байта (см. .env.example)'),
  PORT: z.coerce.number().int().positive().default(3000),
  /** адреса фронтенда через запятую */
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  UPLOAD_DIR: z.string().default('./uploads'),
  /** запросов в минуту с одного адреса (вход — отдельный, строже) */
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(300),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Ошибка в переменных окружения (.env):\n${lines.join('\n')}`);
  }
  return result.data;
}
