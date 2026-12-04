import assert from 'node:assert/strict';
import { test } from 'vitest';
import * as C from './converter.js';

const input = { width: 1200, height: 1200 };
const output = { width: 1440, height: 1400 };
const image = { width: 2904, height: 2272 };
const example = '#imgBackground { transform: translate(-1451.7px, -1136.0px) rotate(0deg) scale(0.6543); }';

const read = (text, canvas = input, file = image) =>
  C.parseTransform(C.parseInput(text).list, canvas, C.baseSize(canvas, file));

/* Which point of the file (as a fraction) shows at the canvas centre, mirroring the template CSS. */
const framing = (t, canvas, file, origin) => {
  const box = C.baseSize(canvas, file);
  const o = origin === 'top-left' ? [0, 0] : [box.width / 2, box.height / 2];
  const angle = (-parseFloat(t.rotate) * Math.PI) / 180;
  const dx = -o[0] - t.x;
  const dy = -o[1] - t.y;
  return {
    x: (o[0] + (dx * Math.cos(angle) - dy * Math.sin(angle)) / t.scale) / box.width,
    y: (o[1] + (dx * Math.sin(angle) + dy * Math.cos(angle)) / t.scale) / box.height,
    zoom: t.scale * box.grow,
  };
};

test('converts the example for the centred template', () => {
  const result = C.convertTransform(read(example), input, output, image);
  assert.equal(
    C.formatRule('#imgBackground', result),
    '#imgBackground {\n  transform: translate(-1451.6px, -1136.0px) rotate(0deg) scale(0.7852);\n}',
  );
});

test('keeps the same framing for both origins, rotation and small images', () => {
  const css = 'translate(-300px, -250px) rotate(12deg) scale(0.9)';
  for (const file of [image, { width: 800, height: 500 }]) {
    for (const origin of ['center', 'top-left']) {
      const source = read(css, input, file);
      const result = C.convertTransform(source, input, output, file, { origin });
      const before = framing(source, input, file, origin);
      const after = framing(result, output, file, origin);
      assert.ok(Math.abs(before.x - after.x) < 1e-9);
      assert.ok(Math.abs(before.y - after.y) < 1e-9);
      assert.ok(Math.abs(after.zoom - before.zoom * 1.2) < 1e-9);
    }
  }
});

test('enlarges an image only when it is smaller than the canvas', () => {
  assert.equal(C.baseSize(input, image).width, 2904);
  const small = C.baseSize(input, { width: 800, height: 500 });
  assert.deepEqual([small.width, small.height], [1920, 1200]);
});

test('the template centring stays centred', () => {
  const source = read('translate(-50%, -50%)');
  const result = C.convertTransform(source, input, input, image);
  assert.equal(C.formatTransform(result), 'translate(-1452.0px, -1136.0px) rotate(0deg) scale(1.0000)');
});

test('same size in and out changes nothing', () => {
  const source = read(example);
  const result = C.convertTransform(source, input, input, image);
  assert.equal(C.formatTransform(result), C.formatTransform(source));
});

test('scales by the larger ratio so the output is filled', () => {
  const source = read(example);
  const tall = { width: 1080, height: 1920 };
  const result = C.convertTransform(source, input, tall, image);
  assert.equal(result.scale, 0.6543 * 1.6);
  assert.equal(C.coversCanvas(result, tall, image, 'center'), true);
});

test('reads vw and vh against the input size', () => {
  const t = read('transform: translate(-50vw, -25vh) scale(0.5);', { width: 1000, height: 800 });
  assert.deepEqual([t.x, t.y], [-500, -200]);
});

test('reads a size prefix and keeps the selector', () => {
  const parsed = C.parseInput(`'1200x1200, ${example}'`);
  assert.deepEqual(parsed.size, input);
  assert.equal(parsed.selector, '#imgBackground');
});

test('reads transform-origin from the pasted CSS', () => {
  assert.equal(C.parseInput(example).origin, 'center');
  assert.equal(C.parseInput('#a { transform-origin: left top; transform: scale(1); }').origin, 'top-left');
  assert.throws(() => C.parseInput('#a { transform-origin: 10px 20px; transform: scale(1); }'), /not supported/);
});

test('finds the id a selector targets', () => {
  assert.equal(C.targetId(C.parseInput('#imgLogo { transform: scale(1); }').selector), 'imgLogo');
  assert.equal(C.targetId('#stage #img_2-b'), 'img_2-b');
  assert.equal(C.targetId('.hero img'), '');
});

test('uses the last transform, and does not silently ignore trailing text', () => {
  assert.equal(C.parseInput('#a { transform: scale(0.5); transform: scale(0.9); }').list, 'scale(0.9)');
  assert.throws(() => C.parseInput('#a { transform: scale(0.5); } transform: scale(0.9);'), /extra text/);
});

test('reports gaps', () => {
  assert.equal(C.coversCanvas(read(example), input, image, 'center'), true);
  assert.equal(C.coversCanvas(read('translate(-50%, -50%) scale(0.1)'), input, image, 'center'), false);
});

test('rejects input it cannot convert correctly', () => {
  assert.throws(() => read('scale(0.5) translate(10px, 10px)'), /order/);
  assert.throws(() => read('translate(calc(1px + 2px), 0)'));
  assert.throws(() => read('skew(10deg)'), /not supported/);
  assert.throws(() => read('translate(2em, 0)'), /unit/);
  assert.throws(() => read('scale(0)'), /greater than 0/);
});
