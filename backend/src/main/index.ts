import 'reflect-metadata';

import { container } from '@config/DependencyContainer';
import appConfig from '../config/index';
import { App } from './App';

const app = new App(container);

(async () => {
  await app.start();
})();

console.log(
  `[api] listening on http://${appConfig.get('server.host')}:${appConfig.get('server.port')} (${appConfig.get('env')})`,
);
