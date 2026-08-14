import { S3Client } from '@aws-sdk/client-s3';
import appConfig from '@config/index';
import type { IFileStorage } from '@document-processing/domain/repositories/IFileStorage';
import { injectable } from 'inversify';

/**
 * Implementacion real de IFileStorage contra S3 (LocalStack en desarrollo).
 * `forcePathStyle: true` es necesario contra LocalStack: sin el, el SDK
 * intenta resolver `<bucket>.s3.localhost`, que no existe fuera de AWS real.
 *
 * TODO:
 *   - upload(): `PutObjectCommand` con `Bucket`, `Key: params.key`,
 *     `Body: params.body`, `ContentType: params.contentType`. Devolver
 *     `params.key` (o una URL construida con el bucket) como resultado —
 *     eso es lo que se guarda en `Upload.fileUrl`.
 *   - download(): `GetObjectCommand` con `Bucket`/`Key`, y convertir el
 *     stream de la respuesta (`response.Body`) a Buffer (el SDK v3 expone
 *     `response.Body.transformToByteArray()` en Node 18+).
 */
@injectable()
export class S3FileStorage implements IFileStorage {
  private readonly client: S3Client;
  private readonly bucket: string;

  public constructor() {
    this.bucket = appConfig.get('aws.s3Bucket');

    this.client = new S3Client({
      region: appConfig.get('aws.region'),
      endpoint: appConfig.get('aws.endpoint') ?? undefined,
      forcePathStyle: appConfig.get('aws.endpoint') !== null,
      credentials: {
        accessKeyId: appConfig.get('aws.accessKeyId'),
        secretAccessKey: appConfig.get('aws.secretAccessKey'),
      },
    });
  }

  public async upload(_params: {
    key: string;
    body: Buffer;
    contentType: string;
  }): Promise<string> {
    throw new Error('Not implemented: S3FileStorage.upload');
  }

  public async download(_key: string): Promise<Buffer> {
    throw new Error('Not implemented: S3FileStorage.download');
  }
}
