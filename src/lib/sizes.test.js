import { expect, test } from 'vitest';
import { suggestSizes } from './sizes.js';

test('suggests only the exact same ratio, without the input size', () => {
  expect(suggestSizes({ width: '1200', height: '1200' })).toEqual([
    '600x600', '1080x1080', '1440x1440', '2160x2160',
  ]);
  expect(suggestSizes({ width: 1080, height: 1920 })).toEqual(['720x1280']);
});

test('suggests nothing for an unusual or incomplete size', () => {
  expect(suggestSizes({ width: 1234, height: 777 })).toEqual([]);
  expect(suggestSizes({ width: '', height: '1200' })).toEqual([]);
});
