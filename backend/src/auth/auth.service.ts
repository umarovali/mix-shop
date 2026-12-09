import { BadRequestException, Injectable } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminUser } from './admin.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  /** Суперадмин, или null, если номер или пароль неверны. Время ответа не выдаёт, есть ли такой номер. */
  async verify(phone: string, password: string): Promise<AdminUser | null> {
    const found = await this.prisma.admin.findUnique({ where: { phone } });
    // нет такого номера — verify() всё равно проверит пустышку, чтобы ответ шёл столько же времени
    const valid = await this.passwordHasher.verify(password, found?.passwordHash);
    if (!valid || !found) return null;
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.prisma.admin.update({
        where: { id: found.id },
        data: { passwordHash: await this.passwordHasher.hash(password) },
      });
    }
    return { id: found.id, phone: found.phone };
  }

  /** Для проверки токена на каждом запросе. */
  findForToken(id: number) {
    return this.prisma.admin.findUnique({
      where: { id },
      select: { id: true, phone: true, passwordChangedAt: true },
    });
  }

  issueToken(admin: AdminUser) {
    return this.tokens.issue(String(admin.id), { method: 'password' });
  }

  /**
   * Смена пароля из профиля. Все ранее выданные токены перестают действовать,
   * поэтому сразу выдаём новый — чтобы админ остался в системе.
   */
  async changePassword(admin: AdminUser, currentPassword: string, newPassword: string) {
    const valid = await this.verify(admin.phone, currentPassword);
    if (!valid) throw new BadRequestException(['currentPassword: Неверный текущий пароль']);

    await this.prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash: await this.passwordHasher.hash(newPassword), passwordChangedAt: new Date() },
    });
    // iat в токене — в секундах: ждём начала следующей секунды, чтобы новый токен был не старше смены пароля
    await new Promise((r) => setTimeout(r, 1000 - (Date.now() % 1000)));
    return this.issueToken(admin);
  }
}
