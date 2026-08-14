import { SQSClient } from '@aws-sdk/client-sqs';
import appConfig from '@config/index';
import type { ProcessFileCommand } from '@document-processing/application/commands/objects/ProcessFileCommand';
import type { IMessageConsumer } from '@shared/infrastructure/messaging/IMessageConsumer';
import { injectable } from 'inversify';

/**
 * Implementacion real de IMessageConsumer contra SQS, usada por
 * FileProcessingWorker.ts. Long polling (`WaitTimeSeconds`) reduce el
 * numero de llamadas vacias a SQS comparado con short polling.
 *
 * TODO:
 *   - receive(): `ReceiveMessageCommand` con `QueueUrl`, `MaxNumberOfMessages: 1`,
 *     `WaitTimeSeconds: 5`. Si `Messages` viene vacio o undefined, devolver
 *     null. Si hay un mensaje, `JSON.parse(message.Body)` y devolver
 *     `{ message, receiptHandle: message.ReceiptHandle }`.
 *   - delete(): `DeleteMessageCommand` con `QueueUrl` y `ReceiptHandle`.
 *     Se llama solo despues de procesar el mensaje con exito — si el
 *     procesamiento falla y no se borra, SQS lo vuelve a entregar tras el
 *     VisibilityTimeout, y tras 3 intentos fallidos cae a la DLQ
 *     (configurada en docker/localstack/init-aws.sh).
 */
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
    throw new Error('Not implemented: SqsMessageConsumer.receive');
  }

  public async delete(_receiptHandle: string): Promise<void> {
    throw new Error('Not implemented: SqsMessageConsumer.delete');
  }
}
