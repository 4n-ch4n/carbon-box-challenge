import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import appConfig from '@config/index';
import type { IFileStorage } from '@document-processing/domain/repositories';
import { injectable } from 'inversify';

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

  public async upload(params: { key: string; body: Buffer; contentType: string }): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    });

    await this.client.send(command);

    return params.key;
  }

  public async download(key: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    const response = await this.client.send(command);

    if (!response.Body) {
      throw new Error(`S3 object has no body: ${key}`);
    }

    const bytes = await response.Body.transformToByteArray();

    return Buffer.from(bytes);
  }
}
