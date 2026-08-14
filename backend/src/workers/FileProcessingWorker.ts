import 'reflect-metadata';

import { container } from '@config/DependencyContainer';
import appConfig from '@config/index';
import { MESSAGE_CONSUMER } from '@config/Symbols';
import { ProcessFileCommandHandler } from '@document-processing/application/commands/handlers/ProcessFileCommandHandler';
import type { ProcessFileCommand } from '@document-processing/application/commands/objects/ProcessFileCommand';
import type { IMessageConsumer } from '@shared/infrastructure/messaging/IMessageConsumer';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main(): Promise<void> {
  const consumer = container.get<IMessageConsumer<ProcessFileCommand>>(MESSAGE_CONSUMER);
  const handler = container.get(ProcessFileCommandHandler);
  const pollIntervalMs = appConfig.get('worker.pollIntervalMs');

  let running = true;
  const stop = (): void => {
    running = false;
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  console.log(`[worker] polling started (interval: ${pollIntervalMs}ms)`);

  while (running) {
    try {
      const received = await consumer.receive();

      if (received === null) {
        await sleep(pollIntervalMs);
        continue;
      }

      const { message, receiptHandle } = received;
      const result = await handler.execute(message);

      if (result.isLeft()) {
        console.error(`[worker] failed to process upload: ${result.value.message}`);
        continue;
      }

      await consumer.delete(receiptHandle);
    } catch (error) {
      console.error('[worker] unexpected error in polling loop', error);
      await sleep(pollIntervalMs);
    }
  }

  console.log('[worker] stopped');
}

(async () => await main())();
