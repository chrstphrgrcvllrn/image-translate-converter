import { tokenizeCss } from '../lib/css.js';

export default function CssCode({ code }) {
  return tokenizeCss(code).map(([type, text], index) => (
    <span key={index} className={`token-${type}`}>
      {text}
    </span>
  ));
}
