import { useRef } from 'react';
import CssCode from './CssCode.jsx';

// short lines, so the whole example fits the box
const PLACEHOLDER = `Paste your CSS, for example:
#imgBackground {
  transform: translate(-100px, -50px)
    rotate(0deg) scale(0.5);
}`;

/* A transparent textarea over a coloured copy of the same text. */
export default function CssEditor({ value, onChange, onFormat, invalid }) {
  const colours = useRef(null);

  return (
    <div className="editor">
      <pre ref={colours} className="css-box" aria-hidden="true">
        <CssCode code={`${value}\n`} />
      </pre>
      <textarea
        className="css-box"
        aria-label="Input CSS"
        spellCheck="false"
        placeholder={PLACEHOLDER}
        value={value}
        onChange={onChange}
        onBlur={onFormat}
        onMouseUp={onFormat}
        onScroll={(event) => {
          colours.current.scrollTop = event.target.scrollTop;
        }}
        aria-invalid={invalid}
      />
    </div>
  );
}
