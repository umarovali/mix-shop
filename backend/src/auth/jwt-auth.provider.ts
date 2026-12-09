import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import type { AdminUser } from './admin.types.js';

/** Authorization: Bearer <токен>. Админ загружается из базы на каждом запросе. */
@Injectable()
export class JwtAuth extends JwtBearerProvider<AdminUser> {
  constructor(
    private readonly auth: AuthService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate({ sub, iat }: JwtClaims) {
    const id = Number(sub);
    if (!Number.isInteger(id)) return null;
    const admin = await this.auth.findForToken(id);
    if (!admin) return null;
    // токен выдан до смены (сброса) пароля — недействителен
    if (typeof iat !== 'number' || iat * 1000 < admin.passwordChangedAt.getTime()) return null;
    return { id: admin.id, phone: admin.phone };
  }
}
