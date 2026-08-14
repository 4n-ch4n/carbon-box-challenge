import { Controller, type HttpResponse, Post, Request } from '@inversifyjs/http-core';
import type { FastifyRequest } from 'fastify';
import { inject } from 'inversify';

import { BaseController } from '@shared/infrastructure/http/BaseController';
import { CreateUploadCommandHandler } from '@document-processing/application/commands/handlers/CreateUploadCommandHandler';


/**
 * POST /api/v1/uploads — recibe el CSV como multipart/form-data.
 *
 * TODO:
 *   1. Leer el archivo con `await request.file()` (requiere que App.ts haya
 *      registrado `useMultipartFormData: true` en el adapter — ya esta en
 *      el plan de App.ts). Si es undefined, devolver
 *      `new BadRequestHttpResponse(undefined, 'file is required')` (importar
 *      desde '@inversifyjs/http-core').
 *   2. `const fileContent = await file.toBuffer()`.
 *   3. `userId`: este proyecto no implementa autenticacion; usar un valor
 *      fijo o un header simple (ej. `x-user-id`) como TODO documentado en
 *      el README, no bloquea el resto del flujo.
 *   4. Construir `new CreateUploadCommand(file.filename, fileContent, userId)`
 *      (importar desde '../../application/commands/objects/CreateUploadCommand.js')
 *      y pasarlo a `this.handler.execute(...)`.
 *   5. Devolver `this.handle(result, (value) => new CreatedHttpResponse(value))`
 *      (importar CreatedHttpResponse desde '@inversifyjs/http-core').
 */
// @Controller() ya aplica @injectable() internamente; agregarlo de nuevo
// rompe en runtime con "Cannot apply @injectable decorator multiple times".
@Controller('/api/v1/uploads')
export class CreateUploadController extends BaseController {
  public constructor(
    @inject(CreateUploadCommandHandler) private readonly handler: CreateUploadCommandHandler,
  ) {
    super();
  }

  @Post()
  public async create(@Request() _request: FastifyRequest): Promise<HttpResponse> {
    throw new Error('Not implemented: CreateUploadController.create');
  }
}
