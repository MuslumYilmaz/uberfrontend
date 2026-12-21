// Wrong (task 4): the arrow keys are read on window, so they move the carousel wherever focus is.
import React, { useEffect, useState } from 'react';
import './App.css';

// Given code: the image sets and the autoplay interval. Treat it as given.
type Slide = { id: string; src: string; alt: string };
type ImageSetName = 'four' | 'one' | 'none';

// Time between two automatic moves, in milliseconds.
const AUTOPLAY_MS = 1500;

// Draws a slide as an SVG data URI, so the page loads nothing over the network.
function drawSlide(sky: string, ground: string, shapes: string, caption: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">` +
    `<rect width="640" height="360" fill="${sky}"/>` +
    `<rect y="260" width="640" height="100" fill="${ground}"/>` +
    shapes +
    `<text x="24" y="336" font-family="system-ui, sans-serif" font-size="26" fill="#ffffff">${caption}</text>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const HILLS: Slide = {
  id: 'hills',
  alt: 'Sun over green hills',
  src: drawSlide(
    '#9bd0f5',
    '#3f8a32',
    '<circle cx="500" cy="100" r="48" fill="#ffd23f"/><ellipse cx="160" cy="270" rx="260" ry="90" fill="#5aa845"/><ellipse cx="470" cy="280" rx="240" ry="70" fill="#4c9a3a"/>',
    'Sun over green hills',
  ),
};

const SAILBOAT: Slide = {
  id: 'sailboat',
  alt: 'Sailboat on a calm sea',
  src: drawSlide(
    '#f7c59f',
    '#2e6f9e',
    '<polygon points="320,90 320,240 410,240" fill="#ffffff"/><polygon points="312,110 312,240 250,240" fill="#f1f1f1"/><polygon points="240,248 420,248 395,275 265,275" fill="#7a4a2a"/>',
    'Sailboat on a calm sea',
  ),
};

const PEAKS: Slide = {
  id: 'peaks',
  alt: 'Snowy mountain peaks',
  src: drawSlide(
    '#cfe3f3',
    '#8aa1b1',
    '<polygon points="40,270 230,70 420,270" fill="#6c7f8e"/><polygon points="190,112 230,70 270,112 250,104 230,118 210,104" fill="#ffffff"/><polygon points="280,270 450,110 620,270" fill="#5b6d7b"/><polygon points="418,140 450,110 482,140 466,134 450,146 434,134" fill="#ffffff"/>',
    'Snowy mountain peaks',
  ),
};

const SKYLINE: Slide = {
  id: 'skyline',
  alt: 'City skyline at night',
  src: drawSlide(
    '#1d2541',
    '#2b2b3a',
    '<circle cx="540" cy="80" r="30" fill="#f4f1c9"/><rect x="60" y="140" width="80" height="130" fill="#3a3f5c"/><rect x="160" y="90" width="70" height="180" fill="#444a6b"/><rect x="250" y="160" width="90" height="110" fill="#3a3f5c"/><rect x="360" y="110" width="60" height="160" fill="#444a6b"/><rect x="440" y="170" width="100" height="100" fill="#3a3f5c"/><rect x="180" y="110" width="12" height="12" fill="#ffd86b"/><rect x="200" y="140" width="12" height="12" fill="#ffd86b"/><rect x="80" y="170" width="12" height="12" fill="#ffd86b"/><rect x="380" y="130" width="12" height="12" fill="#ffd86b"/><rect x="470" y="190" width="12" height="12" fill="#ffd86b"/>',
    'City skyline at night',
  ),
};

const TREE: Slide = {
  id: 'tree',
  alt: 'Lone tree in a field',
  src: drawSlide(
    '#bfe0f2',
    '#c9b458',
    '<rect x="306" y="170" width="28" height="100" fill="#6b4226"/><circle cx="320" cy="150" r="70" fill="#3f7d3a"/>',
    'Lone tree in a field',
  ),
};

// The three sets the page can show.
const IMAGE_SETS: Record<ImageSetName, Slide[]> = {
  four: [HILLS, SAILBOAT, PEAKS, SKYLINE],
  one: [TREE],
  none: [],
};

type CarouselProps = { images: Slide[]; intervalMs: number };

function Carousel({ images, intervalMs }: CarouselProps) {
  const count = images.length;
  const [index, setIndex] = useState(0);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);

  // Autoplay is derived, not stored: it runs with two images or more while neither the pointer nor focus is inside.
  const playing = count > 1 && !pointerInside && !focusInside;

  // One timeout per shown image. A move by hand changes index, so the cleanup clears the old timeout and the full
  // interval starts again; a pause clears it; so does unmounting.
  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % count), intervalMs);
    return () => window.clearTimeout(timer);
  }, [playing, index, count, intervalMs]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') setIndex((current) => (current + 1) % count);
      else if (event.key === 'ArrowLeft') setIndex((current) => (current - 1 + count) % count);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count]);

  // Wraps both ways: -1 becomes the last image and count becomes the first.
  const show = (next: number) => setIndex(((next % count) + count) % count);

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      show(index - 1);
    }
  }

  function handleBlur(event: React.FocusEvent<HTMLElement>) {
    // Focus moving from one control inside the carousel to another has not left it.
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusInside(false);
  }

  if (count === 0) {
    return (
      <section className="carousel" aria-label="Photos">
        <p className="carousel-empty">No images to show.</p>
      </section>
    );
  }

  const image = images[index];
  return (
    <section
      className="carousel"
      aria-roledescription="carousel"
      aria-label="Photos"
      tabIndex={0}
      onMouseEnter={() => setPointerInside(true)}
      onMouseLeave={() => setPointerInside(false)}
      onFocus={() => setFocusInside(true)}
      onBlur={handleBlur}
    >
      <img className="carousel-image" src={image.src} alt={image.alt} />
      <p className="carousel-status" aria-live={playing ? 'off' : 'polite'}>
        Image {index + 1} of {count}
      </p>
      {count > 1 && (
        <div className="carousel-controls">
          <button type="button" className="carousel-arrow" aria-label="Previous image" onClick={() => show(index - 1)}>
            ‹
          </button>
          <div className="carousel-dots">
            {images.map((slide, position) => (
              <button
                key={slide.id}
                type="button"
                className="carousel-dot"
                aria-label={`Show image ${position + 1}`}
                aria-current={position === index ? 'true' : undefined}
                onClick={() => show(position)}
              />
            ))}
          </div>
          <button type="button" className="carousel-arrow" aria-label="Next image" onClick={() => show(index + 1)}>
            ›
          </button>
        </div>
      )}
    </section>
  );
}

// Given: the page around the carousel. Choosing a set in select.image-set mounts a new Carousel with those images.
export default function App() {
  const [setName, setSetName] = useState<ImageSetName>('four');
  return (
    <main className="carousel-app">
      <h1>Photo carousel</h1>
      <label className="set-picker">
        Images
        <select className="image-set" value={setName} onChange={(event) => setSetName(event.target.value as ImageSetName)}>
          <option value="four">Four images</option>
          <option value="one">One image</option>
          <option value="none">No images</option>
        </select>
      </label>
      <Carousel key={setName} images={IMAGE_SETS[setName]} intervalMs={AUTOPLAY_MS} />
    </main>
  );
}
