import { SQSClient } from '@aws-sdk/client-sqs';
import appConfig from '@config/index';
import type { ProcessFileCommand } from '@document-processing/application/commands/objects/ProcessFileCommand';
import type { IMessagePublisher } from '@shared/infrastructure/messaging/IMessagePublisher';
import { injectable } from 'inversify';

/**
 * Implementacion real de IMessagePublisher contra SQS (LocalStack en
 * desarrollo, AWS real en produccion — mismo codigo, cambia solo el
 * endpoint via config.aws.endpoint). El cliente se construye en el
 * constructor porque es barato y sin estado de red hasta el primer envio;
 * DocumentProcessingModule lo registra en singleton scope.
 *
 * `appConfig` se importa directo (no se inyecta por Inversify): ya es un
 * singleton de modulo validado una sola vez al arrancar el proceso, igual
 * que leer `process.env` — no hay una segunda implementacion que sustituir
 * en tests, asi que forzarlo por DI solo anadiria un binding sin beneficio.
 *
 * TODO en publish(): usar `SendMessageCommand` con
 * `QueueUrl: this.queueUrl` y `MessageBody: JSON.stringify(message)`, y
 * awaitear `this.client.send(command)`.
 */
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

  public async publish(_message: ProcessFileCommand): Promise<void> {
    throw new Error('Not implemented: SqsMessagePublisher.publish');
  }
}
