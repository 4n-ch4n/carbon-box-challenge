import { CreateUploadCommandHandler } from '@document-processing/application/commands/handlers';
import type { CreateUploadCommand } from '@document-processing/application/commands/objects';
import {
  GetUploadByIdQueryHandler,
  GetUploadResultsQueryHandler,
  ListUploadsQueryHandler,
} from '@document-processing/application/queries/handlers';
import type {
  GetUploadByIdQuery,
  GetUploadResultsQuery,
  ListUploadsQuery,
} from '@document-processing/application/queries/objects';
import {
  BadRequestHttpResponse,
  Controller,
  CreatedHttpResponse,
  Get,
  type HttpResponse,
  OkHttpResponse,
  Params,
  Post,
  Query,
  Request,
} from '@inversifyjs/http-core';
import { BaseController } from '@shared/infrastructure/http';
import type { FastifyRequest } from 'fastify';
import { inject } from 'inversify';

const DEMO_USER_ID = 'demo-user';

@Controller('/api/v1/uploads')
export class UploadController extends BaseController {
  public constructor(
    @inject(CreateUploadCommandHandler)
    private readonly createUploadHandler: CreateUploadCommandHandler,
    @inject(GetUploadByIdQueryHandler)
    private readonly getUploadByIdHandler: GetUploadByIdQueryHandler,
    @inject(GetUploadResultsQueryHandler)
    private readonly getUploadResultsHandler: GetUploadResultsQueryHandler,
    @inject(ListUploadsQueryHandler)
    private readonly listUploadsHandler: ListUploadsQueryHandler,
  ) {
    super();
  }

  @Post()
  public async create(@Request() request: FastifyRequest): Promise<HttpResponse> {
    if (!request.isMultipart()) {
      return new BadRequestHttpResponse(undefined, 'file is required');
    }

    const file = await request.file();

    if (file === undefined) {
      return new BadRequestHttpResponse(undefined, 'file is required');
    }

    const fileContent = await file.toBuffer();

    const command: CreateUploadCommand = {
      fileName: file.filename,
      fileContent: fileContent,
      userId: DEMO_USER_ID,
    };

    const result = await this.createUploadHandler.execute(command);

    return this.handle(result, (value) => new CreatedHttpResponse(value));
  }

  @Get('/:id')
  public async byId(@Params({ name: 'id' }) id: string): Promise<HttpResponse> {
    const query: GetUploadByIdQuery = { uploadId: id };
    const result = await this.getUploadByIdHandler.execute(query);

    return this.handle(result, (value) => new OkHttpResponse(value));
  }

  @Get('/:id/results')
  public async results(@Params({ name: 'id' }) id: string): Promise<HttpResponse> {
    const query: GetUploadResultsQuery = { uploadId: id };
    const result = await this.getUploadResultsHandler.execute(query);

    return this.handle(result, (value) => new OkHttpResponse(value));
  }

  @Get()
  public async list(
    @Query({ name: 'page' }) page: string | undefined,
    @Query({ name: 'limit' }) limit: string | undefined,
  ): Promise<HttpResponse> {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    const query: ListUploadsQuery = {
      userId: DEMO_USER_ID,
      page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
      limit: Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 10,
    };

    const result = await this.listUploadsHandler.execute(query);

    return this.handle(result, (value) => new OkHttpResponse(value));
  }
}
