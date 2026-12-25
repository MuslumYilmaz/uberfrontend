// Wrong: every step adds the same rounded amount, so the last one goes past the value.
import React, { useEffect, useRef, useState } from 'react';
import { FilmPlayer } from './FilmPlayer';
import { HeroPicture } from './HeroPicture';
import { content, numberText } from './content';
import { useOnScreen } from './useOnScreen';

/** One name and the space after it, in pixels, as in App.css. */
const PARTNER_STEP = 200;
/** Wider than any page that the strip has to fill, in pixels. */
const WIDEST_PAGE = 4000;
const COUNT_MS = 2000;

export function Landing({ lessMotion }: { lessMotion: boolean }) {
  return (
    <>
      <Hero />
      <Partners names={content.partners} startsMoving={!lessMotion} />
      <Cards />
      <Numbers counts={!lessMotion} />
    </>
  );
}

function Hero() {
  const [filmOpen, setFilmOpen] = useState(false);

  return (
    <section className="wrap hero">
      <div className="hero-text">
        <h1>{content.hero.title}</h1>
        <p>{content.hero.text}</p>
        <button type="button" className="button" onClick={() => setFilmOpen(true)}>
          Watch the film
        </button>
      </div>
      <div className="hero-picture">
        <HeroPicture />
      </div>
      {filmOpen && <Film onClose={() => setFilmOpen(false)} />}
    </section>
  );
}

function Film({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="film" aria-labelledby="film-title" onClose={onClose}>
      <h2 id="film-title">{content.film.title}</h2>
      <FilmPlayer playing muted={!sound} />
      <div className="film-buttons">
        <button type="button" className="button" onClick={() => setSound(!sound)}>
          {sound ? 'Turn sound off' : 'Turn sound on'}
        </button>
        <button type="button" className="button" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}

function Partners({ names, startsMoving }: { names: string[]; startsMoving: boolean }) {
  const [moving, setMoving] = useState(startsMoving);
  const copies = Math.ceil(WIDEST_PAGE / (names.length * PARTNER_STEP)) + 1;

  return (
    <section className="partners" aria-label="Our partners">
      <div className="partner-strip">
        <div className={moving ? 'partner-track' : 'partner-track paused'} style={{ '--names': names.length } as React.CSSProperties}>
          {Array.from({ length: copies }, (_, copy) => (
            <ul key={copy} className="partner-list" aria-hidden={copy > 0}>
              {names.map((name) => (
                <li key={name} className="partner">
                  {name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" className="button button-quiet" onClick={() => setMoving(!moving)}>
        {moving ? 'Pause partners' : 'Play partners'}
      </button>
    </section>
  );
}

function Cards() {
  return (
    <section className="wrap three-columns" aria-label="How it works">
      {content.cards.map((card) => (
        <article key={card.title} className="card">
          <h2>{card.title}</h2>
          <p className="card-text">{card.text}</p>
        </article>
      ))}
    </section>
  );
}

function Numbers({ counts }: { counts: boolean }) {
  return (
    <section className="wrap three-columns">
      {content.stats.map((stat) => (
        <Stat key={stat.label} {...stat} counts={counts} />
      ))}
    </section>
  );
}

function Stat({ value, unit, label, counts }: { value: number; unit: string; label: string; counts: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(box);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(counts ? 0 : value);

  useEffect(() => {
    if (onScreen) setStarted(true);
  }, [onScreen]);

  useEffect(() => {
    if (!started || shown >= value) return;
    const timer = window.setTimeout(() => setShown(shown + Math.ceil(value / 40)), 50);
    return () => window.clearTimeout(timer);
  }, [started, shown, value]);

  return (
    <div ref={box} className="stat">
      <span className="stat-number">{numberText(shown, unit)}</span>
      {label}
    </div>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
/* The styles of the page. */

.wrap {
  width: min(1120px, 100% - 40px);
  margin: 0 auto;
}

.hero {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4) 0 var(--space-5);
}

.hero h1 {
  font-size: clamp(2.1rem, 1.6rem + 1.6vw, 3rem);
}

.hero p {
  margin: var(--space-2) 0 var(--space-3);
  color: var(--ink-soft);
}

.partners {
  padding: var(--space-3) 0;
  background: var(--sand);
  text-align: center;
}

.partner-strip {
  overflow: hidden;
}

.partner-track,
.partner-list {
  display: flex;
  gap: 40px;
}

/* The track moves by one list of names and starts again. One name and the space after it are 200 px, which take 5 seconds. */

.partner-track {
  width: max-content;
  margin-bottom: var(--space-3);
  animation: one-list calc(var(--names) * 5s) linear infinite;
}

.paused {
  animation-play-state: paused;
}

@keyframes one-list {
  to {
    transform: translateX(calc(var(--names) * -200px));
  }
}

.partner {
  width: 160px;
  font: italic 1.05rem var(--font-title);
  white-space: nowrap;
}

.button-quiet {
  background: transparent;
  color: var(--rust);
}

.three-columns {
  display: grid;
  gap: 16px;
  padding-top: var(--space-5);
}

.numbers {
  padding-bottom: var(--space-5);
}

.card {
  padding: var(--space-3);
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fff;
}

.card h2,
.film h2 {
  margin-bottom: var(--space-1);
  font-size: 1.4rem;
}

.stat {
  color: var(--ink-soft);
  text-align: center;
}

.stat-number {
  display: block;
  color: var(--fern);
  font-weight: 700;
  font-size: 3rem;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.only-read {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.film {
  width: min(760px, 100% - 32px);
  padding: var(--space-3);
  border: 0;
  border-radius: 16px;
  background: var(--paper);
  color: var(--ink);
}

.film::backdrop {
  background: rgb(16 24 21 / 75%);
}

.film-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

@media (min-width: 800px) {
  .hero {
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 64px;
    padding: var(--space-5) 0;
  }

  .hero-picture {
    order: -1;
  }

  .three-columns {
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }
}
`;
document.head.append(layoutStyles);
