import { expect, test } from 'vitest';
import { prettifyCss, tokenizeCss } from './css.js';

const oneLine = '#imgBackground { transform: translate(-1451.7px, -1136.0px) rotate(0deg) scale(0.6543); }';
const pretty = '#imgBackground {\n  transform: translate(-1451.7px, -1136.0px) rotate(0deg) scale(0.6543);\n}';

test('prettifies a rule, dropping a size prefix, and is stable', () => {
  expect(prettifyCss(`'1200x1200, ${oneLine}'`)).toBe(pretty);
  expect(prettifyCss(pretty)).toBe(pretty);
});

test('leaves what it cannot safely lay out', () => {
  for (const text of ['scale(0.5)', '#a { /* x; */ }', '#a { } #b { }']) {
    expect(prettifyCss(text)).toBe(text);
  }
});

test('tokens join back to the source and are typed', () => {
  const tokens = tokenizeCss(pretty);
  expect(tokens.map(([, text]) => text).join('')).toBe(pretty);
  expect(tokens).toContainEqual(['selector', '#imgBackground']);
  expect(tokens).toContainEqual(['property', 'transform']);
  expect(tokens).toContainEqual(['function', 'translate']);
  expect(tokens).toContainEqual(['number', '-1451.7px']);
});
