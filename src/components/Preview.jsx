import { useEffect, useRef, useState } from 'react';
import { formatTransform } from '../lib/converter.js';

const MAX_HEIGHT = 380;

export default function Preview({ label, id, canvas, src, transform, origin }) {
  const box = useRef(null);
  const [available, setAvailable] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const zoom = Math.min(available / canvas.width, MAX_HEIGHT / canvas.height);

  return (
    <figure ref={box} className="preview">
      <figcaption>
        {label} · {canvas.width} × {canvas.height}
        {id && ` · #${id}`}
      </figcaption>
      <div className="frame" style={{ width: canvas.width * zoom, height: canvas.height * zoom }}>
        <div
          className="stage"
          style={{ width: canvas.width, height: canvas.height, transform: `scale(${zoom})` }}
        >
          <img
            id={id || undefined}
            src={src}
            alt={`${label} preview`}
            style={{
              transformOrigin: origin === 'top-left' ? '0 0' : '50% 50%',
              // without one, the template's translate(-50%, -50%) from the stylesheet applies
              transform: transform && formatTransform(transform),
            }}
          />
        </div>
      </div>
    </figure>
  );
}
