import { useState } from 'react';
import { UploadIcon } from './Icons.jsx';

/* Until there is an image this is the call to action: the result depends on it. */
export default function ImageDrop({ id, src, fileName, onFile }) {
  const [over, setOver] = useState(false);

  const drop = (event) => {
    event.preventDefault();
    setOver(false);
    onFile(event.dataTransfer.files[0]);
  };

  const pick = (event) => {
    onFile(event.target.files[0]);
    event.target.value = ''; // lets the same file be picked again
  };

  return (
    <label
      className={['drop', !src && 'empty', over && 'over'].filter(Boolean).join(' ')}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      {src ? <img src={src} alt="" /> : <UploadIcon />}
      <span>
        {fileName || (
          <>
            <strong>Upload your image to get the result</strong>
            <small>The result is based on your image. Click or drop it here.</small>
          </>
        )}
      </span>
      <input id={id} type="file" accept="image/*" className="visually-hidden" onChange={pick} />
    </label>
  );
}
