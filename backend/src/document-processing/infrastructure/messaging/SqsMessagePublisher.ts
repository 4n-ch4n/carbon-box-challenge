import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import appConfig from '@config/index';
import type { ProcessFileCommand } from '@document-processing/application/commands/objects';
import type { IMessagePublisher } from '@shared/infrastructure/messaging';
import { injectable } from 'inversify';

@injectable()
export class SqsMessagePublisher implements IMessagePublisher<ProcessFileCommand> {
  private readonly client: SQSClient;
  private readonly queueUrl: string;

  public constructor() {
    this.queueUrl = appConfig.get('aws.sqsQueueUrl');

    this.client = new SQSClient({
      region: appConfig.get('aws.region'),
      endpoint: appConfig.get('aws.endpoint') ?? undefined,
      credentials: {
        accessKeyId: appConfig.get('aws.accessKeyId'),
        secretAccessKey: appConfig.get('aws.secretAccessKey'),
      },
    });
  }

  public async publish(message: ProcessFileCommand): Promise<void> {
    const command = new SendMessageCommand({
      QueueUrl: this.queueUrl,
      MessageBody: JSON.stringify(message),
    });

    await this.client.send(command);
  }
}
