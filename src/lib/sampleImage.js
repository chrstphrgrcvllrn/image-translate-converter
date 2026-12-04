/* Example artwork: a labelled grid with a landscape in the middle, so crops are easy to compare. */
export function sampleImage({ width, height }) {
  let grid = '';
  for (let x = 256; x < 4096; x += 256) grid += `<path d="M${x} 0V3464"/>`;
  for (let y = 256; y < 3464; y += 256) grid += `<path d="M0 ${y}H4096"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 4096 3464" preserveAspectRatio="xMidYMid slice">
    <rect width="4096" height="3464" fill="#9fd0f5"/>
    <circle cx="2450" cy="1250" r="190" fill="#ffd43b"/>
    <path d="M0 2500 1250 1500 1800 2100 2250 1650 4096 2700V3464H0Z" fill="#4c7a5a"/>
    <path d="M0 2750Q1400 2200 2300 2650T4096 2600V3464H0Z" fill="#2f5d43"/>
    <rect x="1780" y="1880" width="330" height="280" fill="#f1e3d3"/>
    <path d="M1740 1890 1945 1700 2150 1890Z" fill="#c0392b"/>
    <g stroke="#ffffff" stroke-opacity=".45" stroke-width="6" fill="none">${grid}</g>
    <text x="2048" y="1180" font-family="sans-serif" font-size="150" font-weight="700" text-anchor="middle" fill="#14324a">EXAMPLE</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
