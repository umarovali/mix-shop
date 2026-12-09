import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

/**
 * Ошибки базы → понятные HTTP-ответы:
 * P2025 — запись не найдена → 404,
 * P2002 — нарушена уникальность (артикул) → 409,
 * P2003 — запись нельзя удалить, на неё ссылаются (категория с товарами) → 409.
 * Остальное пробрасывается как есть (будет 500).
 */
export function mapPrismaError(
  error: unknown,
  messages: { notFound?: string; unique?: string; inUse?: string } = {},
): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') throw new NotFoundException(messages.notFound ?? 'Не найдено');
    if (error.code === 'P2002') throw new ConflictException(messages.unique ?? 'Такая запись уже есть');
    if (error.code === 'P2003') throw new ConflictException(messages.inUse ?? 'Запись используется');
  }
  throw error;
}
