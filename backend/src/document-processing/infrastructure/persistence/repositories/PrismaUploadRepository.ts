import { PRISMA_CLIENT } from '@config/Symbols';
import type { Upload } from '@document-processing/domain/entities';
import type {
  IUploadRepository,
  ListUploadsFilter,
  ListUploadsResult,
} from '@document-processing/domain/repositories';
import { inject, injectable } from 'inversify';
import type { PrismaClient } from '../../../../generated/prisma/client';
import { PrismaUploadMapper } from '../mappers';

@injectable()
export class PrismaUploadRepository implements IUploadRepository {
  public constructor(@inject(PRISMA_CLIENT) private readonly prisma: PrismaClient) {}

  public async save(upload: Upload): Promise<void> {
    await this.prisma.upload.create({
      data: PrismaUploadMapper.toPersistence(upload),
    });
  }

  public async update(upload: Upload): Promise<void> {
    await this.prisma.upload.update({
      where: { id: upload.id },
      data: PrismaUploadMapper.toPersistence(upload),
    });
  }

  public async findById(id: string): Promise<Upload | null> {
    const model = await this.prisma.upload.findUnique({ where: { id } });

    return model ? PrismaUploadMapper.toDomain(model) : null;
  }

  public async findMany(filter: ListUploadsFilter): Promise<ListUploadsResult> {
    const [models, total] = await Promise.all([
      this.prisma.upload.findMany({
        where: { userId: filter.userId },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.upload.count({ where: { userId: filter.userId } }),
    ]);

    return {
      data: models.map((model) => PrismaUploadMapper.toDomain(model)),
      total: total,
    };
  }
}
