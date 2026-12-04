const SIZES = [
  '600x600', '1080x1080', '1200x1200', '1440x1440', '2160x2160', '1440x1400',
  '1080x1350', '720x1280', '1080x1920', '1280x720', '1920x1080', '1200x628',
  '300x250', '300x600', '728x90', '160x600', '970x250',
];

/* Usual sizes with exactly the same ratio as the input. */
export function suggestSizes({ width, height }) {
  if (!(width > 0) || !(height > 0)) return [];
  return SIZES.filter((value) => {
    const [w, h] = value.split('x').map(Number);
    const sameSize = w === Number(width) && h === Number(height);
    return !sameSize && w * Number(height) === h * Number(width);
  });
}
