import { describe, expect, it } from 'vitest';

import { left, right } from '../shared/domain/Either.js';

describe('Either', () => {
  it('right() creates an Either on the success path', () => {
    const result = right<number>(42);

    expect(result.isRight()).toBe(true);
    expect(result.isLeft()).toBe(false);
    if (result.isRight()) {
      expect(result.value).toBe(42);
    }
  });

  it('left() creates an Either on the error path', () => {
    const result = left<string>('something failed');

    expect(result.isLeft()).toBe(true);
    expect(result.isRight()).toBe(false);
    if (result.isLeft()) {
      expect(result.value).toBe('something failed');
    }
  });

  it('map() transforms the value only when it is Right', () => {
    const result = right<number>(2).map((value) => value * 10);

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value).toBe(20);
    }
  });

  it('map() is a no-op on a Left', () => {
    const result = left<string, number>('error').map((value) => value * 10);

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value).toBe('error');
    }
  });

  it('fold() runs the correct branch depending on the Either side', () => {
    const okMessage = right<number>(5).fold(
      () => 'error',
      (value) => `ok:${value}`,
    );
    const errorMessage = left<string, number>('boom').fold(
      (error) => `error:${error}`,
      () => 'ok',
    );

    expect(okMessage).toBe('ok:5');
    expect(errorMessage).toBe('error:boom');
  });
});
