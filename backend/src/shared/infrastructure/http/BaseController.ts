import {
  BadRequestHttpResponse,
  type HttpResponse,
  InternalServerErrorHttpResponse,
  NotFoundHttpResponse,
} from '@inversifyjs/http-core';

import type { Either } from '@shared/domain/Either';
import { NotFoundError, ValidationError } from '@shared/domain/errors/DomainError';

export abstract class BaseController {
  protected handle<T>(
    result: Either<Error, T>,
    onSuccess: (value: T) => HttpResponse,
  ): HttpResponse {
    if (result.isLeft()) {
      return this.mapErrorToResponse(result.value);
    }

    return onSuccess(result.value);
  }

  private mapErrorToResponse(error: Error): HttpResponse {
    if (error instanceof ValidationError) {
      return new BadRequestHttpResponse(undefined, error.message);
    }

    if (error instanceof NotFoundError) {
      return new NotFoundHttpResponse(undefined, error.message);
    }

    return new InternalServerErrorHttpResponse(undefined, 'Internal server error');
  }
}
