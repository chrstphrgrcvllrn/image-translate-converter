/* In words: how much of the input framing the output trims at scale factor k. */
export function describeFit(input, output, k) {
  for (const side of ['width', 'height']) {
    const scaled = input[side] * k;
    if (scaled - output[side] < 0.5) continue;
    return `trims ${(((scaled - output[side]) / scaled) * 100).toFixed(1)}% of the ${side}`;
  }
  return 'exact match';
}
