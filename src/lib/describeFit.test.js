import { expect, test } from 'vitest';
import { describeFit } from './describeFit.js';

const square = { width: 1200, height: 1200 };

test('describes trimming and exact matches', () => {
  const wider = { width: 1440, height: 1400 };
  expect(describeFit(square, wider, 1.2)).toBe('trims 2.8% of the height');
  expect(describeFit(square, { width: 600, height: 600 }, 0.5)).toBe('exact match');
});
