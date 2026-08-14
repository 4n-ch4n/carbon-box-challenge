import { describe, expect, it } from 'vitest';

import { FileName } from '../document-processing/domain/value-objects/FileName.js';

describe('FileName', () => {
  it('creates a valid FileName when it ends in .csv', () => {
    const result = FileName.create('activity-data.csv');

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.value).toBe('activity-data.csv');
    }
  });

  it('rejects an empty name', () => {
    const result = FileName.create('   ');

    expect(result.isLeft()).toBe(true);
  });

  it('rejects a file without a .csv extension', () => {
    const result = FileName.create('activity-data.xlsx');

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value.message).toMatch(/\.csv/);
    }
  });

  it('two FileName with the same value are equal (content-based comparison)', () => {
    const a = FileName.create('same.csv');
    const b = FileName.create('same.csv');

    expect(a.isRight() && b.isRight()).toBe(true);
    if (a.isRight() && b.isRight()) {
      expect(a.value.equals(b.value)).toBe(true);
    }
  });
});
