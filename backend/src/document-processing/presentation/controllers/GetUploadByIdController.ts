import { GetUploadByIdQueryHandler } from '@document-processing/application/queries/handlers/GetUploadByIdQueryHandler';
import { Controller, Get, type HttpResponse, Params } from '@inversifyjs/http-core';
import { BaseController } from '@shared/infrastructure/http/BaseController';
import { inject } from 'inversify';



/**
 * GET /api/v1/uploads/:id — estado y metadatos de un upload.
 *
 * TODO:
 *   1. Construir `new GetUploadByIdQuery(id)` (importar desde
 *      '../../application/queries/objects/GetUploadByIdQuery.js').
 *   2. `const result = await this.handler.execute(query)`.
 *   3. `return this.handle(result, (value) => new OkHttpResponse(value))`
 *      (importar OkHttpResponse desde '@inversifyjs/http-core').
 */
// @Controller() ya aplica @injectable() internamente; ver nota en
// CreateUploadController.ts.
@Controller('/api/v1/uploads')
export class GetUploadByIdController extends BaseController {
  public constructor(
    @inject(GetUploadByIdQueryHandler) private readonly handler: GetUploadByIdQueryHandler,
  ) {
    super();
  }

  @Get('/:id')
  public async byId(@Params({ name: 'id' }) _id: string): Promise<HttpResponse> {
    throw new Error('Not implemented: GetUploadByIdController.byId');
  }
}
