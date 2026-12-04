export default function SizeFields({ name, size, onChange }) {
  const field = (side) => (
    <input
      type="number"
      min="1"
      inputMode="numeric"
      aria-label={`${name} ${side}`}
      aria-invalid={!(Number(size[side]) > 0)}
      value={size[side]}
      onChange={(event) => onChange({ ...size, [side]: event.target.value })}
    />
  );

  return (
    <div className="dimensions">
      {field('width')}
      <span aria-hidden="true">×</span>
      {field('height')}
    </div>
  );
}
