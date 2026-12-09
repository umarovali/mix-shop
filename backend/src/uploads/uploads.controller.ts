import { BadRequestException, Controller, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { UPLOAD_KINDS, UploadsService, type UploadKind } from './uploads.service.js';

const MAX_BYTES = 15 * 1024 * 1024;

const uploadQuerySchema = z.object({
  kind: z.enum(Object.keys(UPLOAD_KINDS) as [UploadKind, ...UploadKind[]]).default('product'),
});

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  /**
   * multipart/form-data, поле file. ?kind=product|banner|logo → { url, width, height }.
   * Адрес сохраняется в товаре, баннере или магазине.
   */
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_BYTES, files: 1 },
      fileFilter: (_req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Query({ schema: uploadQuerySchema }) query: z.infer<typeof uploadQuerySchema>,
  ) {
    if (!file) throw new BadRequestException('Прикрепите картинку в поле file (до 15 МБ)');
    return this.uploads.save(file.buffer, query.kind);
  }
}
