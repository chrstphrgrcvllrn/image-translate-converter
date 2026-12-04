/* Pure conversion math, no React or DOM. */

const NUMBER = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([a-z%]*)$/i;

function parseValue(text) {
  const match = NUMBER.exec(text.trim());
  if (!match) throw new Error(`Can't read the value "${text.trim()}" (calc() and var() are not supported).`);
  return { number: Number(match[1]), unit: match[2].toLowerCase() };
}

/* vw/vh are relative to the canvas (ad size); % is relative to the image itself. */
function toPx(text, axis, canvas, image) {
  const { number, unit } = parseValue(text);
  if (unit === 'px' || (unit === '' && number === 0)) return number;
  if (unit === 'vw') return (number * canvas.width) / 100;
  if (unit === 'vh') return (number * canvas.height) / 100;
  if (unit === 'vmin') return (number * Math.min(canvas.width, canvas.height)) / 100;
  if (unit === 'vmax') return (number * Math.max(canvas.width, canvas.height)) / 100;
  if (unit === '%') {
    if (!image) throw new Error('A % translate needs the image size.');
    return (number * (axis === 'x' ? image.width : image.height)) / 100;
  }
  throw new Error(`Unsupported translate unit in "${text.trim()}". Use px, vw, vh, vmin, vmax or %.`);
}

/* As in CSS, the last declaration of a property wins. */
function lastDeclaration(text, property) {
  const pattern = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'gi');
  return Array.from(text.matchAll(pattern)).pop()?.[1];
}

/* Read from the pasted CSS; CSS itself defaults to the centre. */
function parseOrigin(text) {
  const declaration = lastDeclaration(text, 'transform-origin');
  if (!declaration) return 'center';
  const value = declaration.replace(/!important/i, '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (['center', 'center center', '50%', '50% 50%'].includes(value)) return 'center';
  if (['0 0', '0px 0px', '0% 0%', 'left top', 'top left'].includes(value)) return 'top-left';
  throw new Error(`transform-origin "${value}" is not supported. Use center or 0 0.`);
}

/* The id the rule targets, e.g. "imgLogo" from "#stage #imgLogo". Empty for other selectors. */
export function targetId(selector) {
  return /#([A-Za-z_-][\w-]*)$/.exec(selector.trim())?.[1] ?? '';
}

/* Accepts a full rule, a bare "transform: ...;" or just the function list,
   optionally prefixed with a size such as "1200x1200,". */
export function parseInput(source) {
  let text = String(source).replace(/\/\*[\s\S]*?\*\//g, ' ').trim().replace(/^['"]|['"]$/g, '');

  let size = null;
  const sizeMatch = /^(\d+)\s*[x×]\s*(\d+)\s*,?\s*/i.exec(text);
  if (sizeMatch) {
    size = { width: Number(sizeMatch[1]), height: Number(sizeMatch[2]) };
    text = text.slice(sizeMatch[0].length);
  }

  if ((text.match(/\{/g) || []).length > 1) throw new Error('Paste one CSS rule at a time.');
  let selector = '#imgBackground';
  const rule = /^([^{}]*)\{([^{}]*)\}?/.exec(text);
  if (rule) {
    // anything left after the rule would be silently ignored, so say so
    if (/[^\s;,'"}]/.test(text.slice(rule[0].length))) throw new Error('There is extra text after the closing }.');
    selector = rule[1].trim() || selector;
    text = rule[2];
  }

  const origin = parseOrigin(text);
  const list = (lastDeclaration(text, 'transform') ?? text).replace(/!important/i, '').replace(/;\s*$/, '').trim();
  if (!list) throw new Error('No transform found. Paste something like: transform: translate(-100px, -50px) scale(0.5);');

  return { size, selector, list, origin };
}

/* Only "translate rotate scale" in that order: the math below depends on the order. */
export function parseTransform(list, canvas, image) {
  const result = { x: 0, y: 0, rotate: '0deg', scale: 1 };
  const pattern = /\s*([a-z0-9]+)\(([^()]*)\)\s*/gy;
  const order = { translate: 0, translatex: 0, translatey: 0, translate3d: 0, rotate: 1, scale: 2 };
  let consumed = 0;
  let stage = 0;
  let match;
  const seen = new Set();

  while ((match = pattern.exec(list))) {
    consumed = pattern.lastIndex;
    const name = match[1].toLowerCase();
    const args = match[2].split(',').map((part) => part.trim());
    if (!(name in order)) throw new Error(`"${match[1]}()" is not supported. Use translate(), rotate() and scale().`);
    if (order[name] < stage) throw new Error('Write the functions in this order: translate() rotate() scale().');
    if (seen.has(name) || (name === 'translate' && (seen.has('translatex') || seen.has('translatey')))) {
      throw new Error(`"${match[1]}()" appears more than once.`);
    }
    seen.add(name);
    stage = order[name];

    if (name === 'translate' || name === 'translate3d') {
      result.x = toPx(args[0], 'x', canvas, image);
      result.y = args[1] === undefined ? 0 : toPx(args[1], 'y', canvas, image);
      if (args[2] !== undefined && parseValue(args[2]).number !== 0) throw new Error('A non-zero Z translate is not supported.');
    } else if (name === 'translatex') {
      result.x = toPx(args[0], 'x', canvas, image);
    } else if (name === 'translatey') {
      result.y = toPx(args[0], 'y', canvas, image);
    } else if (name === 'rotate') {
      const angle = parseValue(args[0]);
      if (!['deg', 'rad', 'turn', 'grad'].includes(angle.unit) && angle.number !== 0) {
        throw new Error('rotate() needs a unit such as deg.');
      }
      result.rotate = angle.unit ? args[0] : '0deg';
    } else {
      const values = args.map((arg) => {
        const { number, unit } = parseValue(arg);
        if (unit && unit !== '%') throw new Error('scale() takes a plain number.');
        return unit === '%' ? number / 100 : number;
      });
      if (values.length > 1 && values[0] !== values[1]) throw new Error('Different X and Y scales would distort the image; use one scale value.');
      if (!(values[0] > 0)) throw new Error('scale() must be greater than 0.');
      result.scale = values[0];
    }
  }

  if (consumed !== list.length) throw new Error(`Can't read the transform near "${list.slice(consumed)}".`);
  return result;
}

/* Scales by whichever side needs more, so the output template is always filled. */
function scaleFactor(input, output) {
  return Math.max(output.width / input.width, output.height / input.height);
}

/* The size the template CSS lays the image out at, before any transform:
   width/height auto with min-width/min-height 100% keeps the file's size,
   enlarged (same ratio) only if it is smaller than the canvas. */
export function baseSize(canvas, image) {
  if (!image || !(image.width > 0) || !(image.height > 0)) throw new Error('The image has no size.');
  const grow = Math.max(1, canvas.width / image.width, canvas.height / image.height);
  return { width: image.width * grow, height: image.height * grow, grow };
}

function toRadians(angle) {
  const { number, unit } = parseValue(angle);
  const perUnit = { deg: Math.PI / 180, rad: 1, turn: 2 * Math.PI, grad: Math.PI / 200 };
  return number * (perUnit[unit] || 0);
}

function rotateVector({ x, y }, radians) {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

/* The transform-origin point inside the laid-out image. */
function originPoint(origin, box) {
  return origin === 'top-left' ? { x: 0, y: 0 } : { x: box.width / 2, y: box.height / 2 };
}

/* From the origin to the image centre, after rotate and scale. */
function originToCentre(transform, box, o) {
  const vector = { x: (box.width / 2 - o.x) * transform.scale, y: (box.height / 2 - o.y) * transform.scale };
  return rotateVector(vector, toRadians(transform.rotate));
}

/* The template puts the image's top-left at the canvas centre (top/left 50%), so the
   image centre sits at d = o + t + R·s·(box/2 − o) from the canvas centre.
   The output shows the same framing k times bigger: d' = k·d and the on-screen size
   of the file is k times the input's. */
export function convertTransform(transform, input, output, image, options) {
  const { origin = 'center' } = options || {};
  const k = scaleFactor(input, output);
  const from = baseSize(input, image);
  const to = baseSize(output, image);
  const fromOrigin = originPoint(origin, from);
  const toOrigin = originPoint(origin, to);

  const arm = originToCentre(transform, from, fromOrigin);
  const centre = { x: fromOrigin.x + transform.x + arm.x, y: fromOrigin.y + transform.y + arm.y };

  const result = { rotate: transform.rotate, scale: (k * transform.scale * from.grow) / to.grow };
  const newArm = originToCentre(result, to, toOrigin);
  result.x = k * centre.x - toOrigin.x - newArm.x;
  result.y = k * centre.y - toOrigin.y - newArm.y;
  return result;
}

/* True when the image fills the whole canvas (no blank edges). */
export function coversCanvas(transform, canvas, image, origin) {
  const box = baseSize(canvas, image);
  const o = originPoint(origin, box);
  const slack = 0.5 / transform.scale; // half a screen pixel, absorbs rounding
  const corners = [[0, 0], [canvas.width, 0], [0, canvas.height], [canvas.width, canvas.height]];
  return corners.every(([qx, qy]) => {
    const offset = {
      x: qx - canvas.width / 2 - o.x - transform.x,
      y: qy - canvas.height / 2 - o.y - transform.y,
    };
    const local = rotateVector(offset, -toRadians(transform.rotate));
    const px = o.x + local.x / transform.scale;
    const py = o.y + local.y / transform.scale;
    return px >= -slack && py >= -slack && px <= box.width + slack && py <= box.height + slack;
  });
}

function fixed(number, digits) {
  const text = number.toFixed(digits);
  return Number(text) === 0 ? (0).toFixed(digits) : text;
}

export function formatTransform(transform) {
  const translate = `translate(${fixed(transform.x, 1)}px, ${fixed(transform.y, 1)}px)`;
  return `${translate} rotate(${transform.rotate}) scale(${fixed(transform.scale, 4)})`;
}

export function formatRule(selector, transform) {
  return `${selector} {\n  transform: ${formatTransform(transform)};\n}`;
}
