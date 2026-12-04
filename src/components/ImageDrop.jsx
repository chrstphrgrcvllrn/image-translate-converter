import { useState } from 'react';

export default function ImageDrop({ src, fileName, onFile }) {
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
      className={over ? 'drop over' : 'drop'}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <img src={src} alt="" />
      <span>{fileName || 'Drop or choose your image'}</span>
      <input type="file" accept="image/*" className="visually-hidden" onChange={pick} />
    </label>
  );
}
