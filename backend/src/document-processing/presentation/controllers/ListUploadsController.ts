import { ListUploadsQueryHandler } from '@document-processing/application/queries/handlers/ListUploadsQueryHandler';
import { Controller, Get, type HttpResponse, Query } from '@inversifyjs/http-core';
import { BaseController } from '@shared/infrastructure/http/BaseController';
import { inject } from 'inversify';


/**
 * GET /api/v1/uploads?page=&limit= — listado paginado.
 *
 * TODO:
 *   1. Parsear page/limit a numero con defaults (page=1, limit=10) — llegan
 *      como string o undefined desde el query string.
 *   2. `userId`: mismo TODO de autenticacion que CreateUploadController.
 *   3. Construir `new ListUploadsQuery(userId, page, limit)` (importar
 *      desde '../../application/queries/objects/ListUploadsQuery.js') y
 *      ejecutar `this.handler.execute(query)`.
 *   4. `return this.handle(result, (value) => new OkHttpResponse(value))`.
 */
// @Controller() ya aplica @injectable() internamente; ver nota en
// CreateUploadController.ts.
@Controller('/api/v1/uploads')
export class ListUploadsController extends BaseController {
  public constructor(
    @inject(ListUploadsQueryHandler) private readonly handler: ListUploadsQueryHandler,
  ) {
    super();
  }

  @Get()
  public async list(
    @Query({ name: 'page' }) _page: string | undefined,
    @Query({ name: 'limit' }) _limit: string | undefined,
  ): Promise<HttpResponse> {
    throw new Error('Not implemented: ListUploadsController.list');
  }
}
