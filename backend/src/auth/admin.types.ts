/** Вошедший суперадмин — то, что видят контроллеры и сервисы. Хеша пароля здесь нет. */
export interface AdminUser {
  id: number;
  /** 996559034034 */
  phone: string;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AdminUser;
    // только токены доступа, без refresh-токенов: истёк — входим заново
    refreshTokens: false;
  }
}
