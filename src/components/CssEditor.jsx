import { useRef } from 'react';
import CssCode from './CssCode.jsx';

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
        placeholder="Paste your CSS"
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
