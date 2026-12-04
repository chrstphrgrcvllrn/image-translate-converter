# Image Translate Converter

Moves a background image transform from one canvas size to another.

```bash
npm install
npm run dev      # start the app
npm test         # conversion tests
npm run lint
npm run build    # production build in dist/
```

The maths assumes the template CSS below on the image, with the pasted `transform` replacing `translate(-50%, -50%)`:

```css
position: absolute; top: 50%; left: 50%;
width: auto; height: auto; min-width: 100%; min-height: 100%;
max-width: none; max-height: none; object-fit: cover; display: block;
```

The image size is read from the uploaded file.
`transform-origin` is read from the pasted CSS (`center` by default, or `0 0`).
