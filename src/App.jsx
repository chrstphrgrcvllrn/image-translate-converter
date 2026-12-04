import { useMemo, useRef, useState } from 'react';
import Chips from './components/Chips.jsx';
import { CopyIcon } from './components/Icons.jsx';
import ImageDrop from './components/ImageDrop.jsx';
import Preview from './components/Preview.jsx';
import Segmented from './components/Segmented.jsx';
import SizeFields from './components/SizeFields.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import {
  baseSize,
  convertTransform,
  coversCanvas,
  formatRule,
  parseInput,
  parseTransform,
  targetId,
} from './lib/converter.js';
import { describeFit } from './lib/describeFit.js';
import { sampleImage } from './lib/sampleImage.js';
import { suggestSizes } from './lib/sizes.js';

const EXAMPLE =
  '#imgBackground { transform: translate(-1451.7px, -1136.0px) rotate(0deg) scale(0.6543); }';
const EXAMPLE_IMAGE = { width: '2904', height: '2272' };

function toSize(size, name) {
  const width = Number(size.width);
  const height = Number(size.height);
  if (!(width > 0) || !(height > 0)) throw new Error(`Enter the ${name} width and height.`);
  return { width, height };
}

function convert({ inputSize, outputSize, imageSize, value, unit }) {
  try {
    const input = toSize(inputSize, 'input');
    const output = toSize(outputSize, 'output');
    const image = toSize(imageSize, 'image');
    const { selector, list, origin } = parseInput(value);
    const source = parseTransform(list, input, baseSize(input, image));
    const converted = convertTransform(source, input, output, image, { origin });
    const gap =
      !coversCanvas(source, input, image, origin) ||
      !coversCanvas(converted, output, image, origin);
    const trim = describeFit(input, output, converted.scale / source.scale);
    const rule = formatRule(selector, converted, output, unit);
    const id = targetId(selector);
    return { input, output, image, source, converted, origin, gap, trim, rule, id };
  } catch (error) {
    return { error: error.message };
  }
}

export default function App() {
  const [imageSize, setImageSize] = useState(EXAMPLE_IMAGE);
  const [uploaded, setUploaded] = useState(null); // { src, name }
  const [fileError, setFileError] = useState('');
  const [inputSize, setInputSize] = useState({ width: '1200', height: '1200' });
  const [outputSize, setOutputSize] = useState({ width: '1440', height: '1440' });
  const [value, setValue] = useState(EXAMPLE);
  const [unit, setUnit] = useState('px');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(0);
  const output = useRef(null);

  const result = convert({ inputSize, outputSize, imageSize, value, unit });

  const sample = useMemo(() => {
    const width = Number(imageSize.width);
    const height = Number(imageSize.height);
    return width > 0 && height > 0 ? sampleImage({ width, height }) : '';
  }, [imageSize.width, imageSize.height]);

  /* A pasted "1200x1200, #imgBackground {…}" also fills the input size. */
  const changeValue = (event) => {
    const text = event.target.value;
    setValue(text);
    try {
      const { size } = parseInput(text);
      if (size) setInputSize({ width: String(size.width), height: String(size.height) });
    } catch {
      // the conversion reports the problem
    }
  };

  const loadImage = (file) => {
    if (!file) return;
    const reader = new FileReader();
    const fail = () => setFileError('That file could not be opened as an image.');
    reader.onerror = fail;
    reader.onload = () => {
      const probe = new Image();
      probe.onload = () => {
        setUploaded({ src: reader.result, name: file.name });
        setImageSize({ width: String(probe.naturalWidth), height: String(probe.naturalHeight) });
        setFileError('');
      };
      probe.onerror = fail;
      probe.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const showToast = (message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(''), 2000);
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(result.rule);
      showToast('Copied to clipboard');
    } catch {
      window.getSelection().selectAllChildren(output.current);
      showToast('Could not copy. Press ⌘C.');
    }
  };

  const src = uploaded?.src || sample;
  const preview = (label, canvas, transform) => (
    <Preview
      label={label}
      id={result.id}
      canvas={canvas}
      src={src}
      transform={transform}
      origin={result.origin}
    />
  );

  return (
    <main>
      <h1 className="visually-hidden">Image Translate Converter</h1>

      <div className="panel upload">
        <div className="upload-row">
          <ImageDrop src={src} fileName={uploaded?.name} onFile={loadImage} />
          <ThemeToggle />
        </div>
        {fileError && (
          <p className="error" role="alert">
            {fileError}
          </p>
        )}
      </div>

      {/* Both panels have the same four rows, which the grid keeps level. */}
      <div className="columns">
        <section className="panel">
          <div className="panel-head">
            <h2>In</h2>
          </div>
          <div className="field">
            <span className="field-label">Input size</span>
            <SizeFields name="Input" size={inputSize} onChange={setInputSize} />
          </div>
          <label className="field">
            <span className="field-label">Input CSS</span>
            <textarea
              className="css-box"
              spellCheck="false"
              value={value}
              onChange={changeValue}
              aria-invalid={Boolean(result.error)}
            />
          </label>
          <div className="messages">
            {result.error && (
              <p className="error" role="alert">
                {result.error}
              </p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Out</h2>
            <Segmented
              label="Units"
              name="unit"
              value={unit}
              onChange={setUnit}
              options={[
                ['px', 'px'],
                ['vw', 'vw / vh'],
              ]}
            />
          </div>
          <div className="field">
            <span className="field-label">Output size</span>
            <SizeFields name="Output" size={outputSize} onChange={setOutputSize} />
            <Chips
              sizes={suggestSizes(inputSize)}
              current={outputSize}
              onChange={setOutputSize}
            />
          </div>
          <div className="field">
            <span className="field-label">Output CSS</span>
            <div className="copy-field">
              <output ref={output} className="css-box" aria-live="polite">
                {result.rule}
              </output>
              <button
                type="button"
                className="icon-button copy"
                onClick={copyResult}
                disabled={!result.rule}
                aria-label="Copy output CSS"
                title="Copy"
              >
                <CopyIcon />
              </button>
            </div>
          </div>
          <div className="messages">
            {!uploaded && <p className="notice">Example image values. Add your own image.</p>}
            {result.gap && <p className="notice">The image leaves blank edges.</p>}
            {result.trim && result.trim !== 'exact match' && (
              <p className="notice">Different shape: {result.trim}.</p>
            )}
          </div>
        </section>
      </div>

      {!result.error && (
        <section className="panel previews">
          {preview('In', result.input, result.source)}
          {preview('Out', result.output, result.converted)}
        </section>
      )}

      <div className="toast-area" role="status">
        {toast && <div className="toast">{toast}</div>}
      </div>
    </main>
  );
}
