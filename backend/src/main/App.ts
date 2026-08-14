import cors from '@fastify/cors';
import { InversifyFastifyHttpAdapter } from '@inversifyjs/http-fastify';
import type { FastifyInstance } from 'fastify';
import type { Container } from 'inversify';

import appConfig from '../config/index';

export class App {
  private readonly adapter: InversifyFastifyHttpAdapter;

  public constructor(container: Container) {
    this.adapter = new InversifyFastifyHttpAdapter(container, {
      logger: appConfig.get('env') !== 'test',
      useMultipartFormData: true,
    });
  }

  public async start(): Promise<FastifyInstance> {
    const app = await this.adapter.build();

    await app.register(cors, {
      origin: true,
    });

    app.get('/health', async () => ({ status: 'ok' }));

    await app.listen({
      host: appConfig.get('server.host'),
      port: appConfig.get('server.port'),
    });

    return app;
  }
}
