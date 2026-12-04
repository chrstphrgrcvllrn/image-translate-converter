/* Display helpers for the two CSS boxes. */

/* One rule, or bare declarations, laid out one declaration per line.
   Anything else (comments, several rules, a bare function list) is left alone. */
export function prettifyCss(source) {
  const text = source
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/^\d+\s*[x×]\s*\d+\s*,?\s*/i, '');
  if (text.includes('/*')) return source;

  const rule = /^([^{}]*)\{([^{}]*)\}$/.exec(text);
  const body = rule ? rule[2] : text;
  if (!body.includes(':') || /[{}]/.test(body)) return source;

  const lines = body
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `${part.replace(/\s*:\s*/, ': ').replace(/\s+/g, ' ')};`);

  if (!rule) return lines.join('\n');
  return `${rule[1].trim()} {\n${lines.map((line) => `  ${line}`).join('\n')}\n}`;
}

const TOKENS = [
  ['comment', /\/\*[\s\S]*?(?:\*\/|$)/y],
  ['selector', /[^{}\s;][^{};]*?(?=\s*\{)/y],
  ['property', /[a-zA-Z-]+(?=\s*:)/y],
  ['function', /[a-zA-Z][\w-]*(?=\()/y],
  ['plain', /[a-zA-Z_#.!][\w-]*/y],
  ['number', /[+-]?(?:\d+\.?\d*|\.\d+)(?:%|[a-zA-Z]+)?/y],
  ['punctuation', /[{}():;,]/y],
  ['plain', /\s+|[\s\S]/y],
];

/* [type, text] pairs that join back to exactly the source. */
export function tokenizeCss(source) {
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    for (const [type, pattern] of TOKENS) {
      pattern.lastIndex = index;
      const match = pattern.exec(source);
      if (match) {
        tokens.push([type, match[0]]);
        index = pattern.lastIndex;
        break;
      }
    }
  }
  return tokens;
}
