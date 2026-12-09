import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { changePasswordSchema, loginSchema, type ChangePasswordBody, type LoginBody } from './auth.schemas.js';
import type { AdminUser } from './admin.types.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** Вход: { phone, password } → { accessToken, expiresIn }. Не больше 5 попыток в минуту с одного адреса. */
  @Public()
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body({ schema: loginSchema }) body: LoginBody) {
    const admin = await this.auth.verify(body.phone, body.password);
    if (!admin) throw new UnauthorizedException('Неверный номер или пароль');
    return this.auth.issueToken(admin);
  }

  @Get('me')
  me(@CurrentUser() admin: AdminUser) {
    return { phone: admin.phone, role: 'superadmin' as const };
  }

  /** Смена пароля из профиля → новый токен (старые перестают действовать). */
  @Post('password')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  changePassword(@CurrentUser() admin: AdminUser, @Body({ schema: changePasswordSchema }) body: ChangePasswordBody) {
    return this.auth.changePassword(admin, body.currentPassword, body.newPassword);
  }
}
