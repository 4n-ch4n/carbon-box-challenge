import { DeleteMessageCommand, ReceiveMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import appConfig from '@config/index';
import type { ProcessFileCommand } from '@document-processing/application/commands/objects';
import type { IMessageConsumer } from '@shared/infrastructure/messaging';
import { injectable } from 'inversify';

@injectable()
export class SqsMessageConsumer implements IMessageConsumer<ProcessFileCommand> {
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

  public async receive(): Promise<{ message: ProcessFileCommand; receiptHandle: string } | null> {
    const command = new ReceiveMessageCommand({
      QueueUrl: this.queueUrl,
      MaxNumberOfMessages: 1,
      WaitTimeSeconds: 5,
    });

    const response = await this.client.send(command);

    if (!response.Messages || response.Messages.length === 0) {
      return null;
    }

    const [sqsMessage] = response.Messages;

    if (!sqsMessage.Body || !sqsMessage.ReceiptHandle) {
      return null;
    }

    const message: ProcessFileCommand = JSON.parse(sqsMessage.Body);

    return { message: message, receiptHandle: sqsMessage.ReceiptHandle };
  }

  public async delete(receiptHandle: string): Promise<void> {
    const command = new DeleteMessageCommand({
      QueueUrl: this.queueUrl,
      ReceiptHandle: receiptHandle,
    });

    await this.client.send(command);
  }
}
