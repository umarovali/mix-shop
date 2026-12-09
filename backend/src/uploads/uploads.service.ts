import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp, { type OutputInfo } from 'sharp';
import type { Env } from '../config/env.js';

/** Для чего картинка: от этого зависит максимальный размер. */
export const UPLOAD_KINDS = { product: 1600, banner: 1920, logo: 512 } as const;
export type UploadKind = keyof typeof UPLOAD_KINDS;

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  readonly dir: string;

  constructor(config: ConfigService<Env, true>) {
    this.dir = resolve(config.get('UPLOAD_DIR', { infer: true }));
  }

  /**
   * Любая картинка (jpg, png, webp, heic с телефона, svg) → WebP, не больше нужного размера, прозрачность сохраняется.
   * SVG тоже переводим в картинку: SVG может содержать скрипты.
   * Возвращает адрес вида /uploads/2026-12/<uuid>.webp
   */
  async save(buffer: Buffer, kind: UploadKind): Promise<{ url: string; width: number; height: number }> {
    const max = UPLOAD_KINDS[kind];
    let output: { data: Buffer; info: OutputInfo };
    try {
      output = await sharp(buffer, { failOn: 'error' })
        .rotate() // поворот по EXIF — фото с телефона не лягут боком
        .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new BadRequestException('Файл не похож на картинку');
    }

    const folder = new Date().toISOString().slice(0, 7); // 2026-12
    const name = `${randomUUID()}.webp`;
    await mkdir(join(this.dir, folder), { recursive: true });
    await writeFile(join(this.dir, folder, name), output.data);
    this.logger.log(`Сохранено ${folder}/${name} (${kind}, ${output.info.width}×${output.info.height})`);

    return { url: `/uploads/${folder}/${name}`, width: output.info.width, height: output.info.height };
  }
}
