/**
 * Создать суперадмина или сбросить ему пароль (если забыл). Запускается на сервере:
 *
 *   npm run admin:set -- --phone "+996 559 03 40 34"
 *
 * Пароль спросит скрытно. Для автоматизации можно передать его в переменной ADMIN_PASSWORD.
 * Все ранее выданные входы (токены) после этого перестают действовать.
 * Суперадмин один: если в базе есть админ с другим номером, его номер заменится на новый.
 */
import 'dotenv/config';
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline';
import { PrismaPg } from '@prisma/adapter-pg';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { normalizePhone } from '../src/auth/phone.js';
import { PASSWORD_MIN } from '../src/auth/auth.schemas.js';

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // не показываем вводимые символы
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput;
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.startsWith(question)) write.call(rl, s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

const { values } = parseArgs({ options: { phone: { type: 'string' } } });
const phone = normalizePhone(values.phone ?? '');
if (!phone) {
  console.error('Укажите номер: npm run admin:set -- --phone "+996 559 03 40 34"');
  process.exit(1);
}

const password = process.env.ADMIN_PASSWORD ?? (await askHidden('Новый пароль: '));
if (password.length < PASSWORD_MIN) {
  console.error(`Пароль должен быть не короче ${PASSWORD_MIN} символов`);
  process.exit(1);
}
if (!process.env.ADMIN_PASSWORD && (await askHidden('Повторите пароль: ')) !== password) {
  console.error('Пароли не совпадают');
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
try {
  const data = { phone, passwordHash: await new PasswordHasher().hash(password), passwordChangedAt: new Date() };
  const existing = await prisma.admin.findFirst({ orderBy: { id: 'asc' } });
  if (existing) {
    await prisma.admin.update({ where: { id: existing.id }, data });
    console.log(`Пароль суперадмина обновлён. Вход: +${phone}`);
  } else {
    await prisma.admin.create({ data });
    console.log(`Суперадмин создан. Вход: +${phone}`);
  }
} finally {
  await prisma.$disconnect();
}
