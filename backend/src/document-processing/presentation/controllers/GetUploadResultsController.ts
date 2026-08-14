import { GetUploadResultsQueryHandler } from '@document-processing/application/queries/handlers/GetUploadResultsQueryHandler';
import { Controller, Get, type HttpResponse, Params } from '@inversifyjs/http-core';
import { BaseController } from '@shared/infrastructure/http/BaseController';
import { inject } from 'inversify';



/**
 * GET /api/v1/uploads/:id/results — filas de ActivityData ya procesadas.
 * El frontend solo llama a este endpoint cuando status === COMPLETED.
 *
 * TODO:
 *   1. Construir `new GetUploadResultsQuery(id)` (importar desde
 *      '../../application/queries/objects/GetUploadResultsQuery.js').
 *   2. `const result = await this.handler.execute(query)`.
 *   3. `return this.handle(result, (value) => new OkHttpResponse(value))`.
 */
// @Controller() ya aplica @injectable() internamente; ver nota en
// CreateUploadController.ts.
@Controller('/api/v1/uploads')
export class GetUploadResultsController extends BaseController {
  public constructor(
    @inject(GetUploadResultsQueryHandler) private readonly handler: GetUploadResultsQueryHandler,
  ) {
    super();
  }

  @Get('/:id/results')
  public async results(@Params({ name: 'id' }) _id: string): Promise<HttpResponse> {
    throw new Error('Not implemented: GetUploadResultsController.results');
  }
}
