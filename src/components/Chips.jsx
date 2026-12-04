/* One-click sizes; the current one is highlighted. */
export default function Chips({ sizes, current, onChange }) {
  if (sizes.length === 0) return null;
  return (
    <div className="chips">
      {sizes.map((value) => {
        const [width, height] = value.split('x');
        return (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={value === `${current.width}x${current.height}`}
            onClick={() => onChange({ width, height })}
          >
            {width} × {height}
          </button>
        );
      })}
    </div>
  );
}
