// Wrong: every card has the same height, and a long text scrolls inside it.
import React, { useEffect, useState } from 'react';
import { fetchSightings } from './api';
import { formatTime, type Sighting } from './sightings';

type FeedState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready'; sightings: Sighting[] };

/** Gets the sightings and shows where the request stands. */
export function Feed() {
  const [state, setState] = useState<FeedState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let gone = false;
    fetchSightings().then(
      (sightings) => {
        if (!gone) setState({ status: 'ready', sightings });
      },
      () => {
        if (!gone) setState({ status: 'failed' });
      },
    );
    return () => {
      gone = true;
    };
  }, [attempt]);

  function tryAgain() {
    setState({ status: 'loading' });
    setAttempt(attempt + 1);
  }

  return (
    <section aria-label="Sightings">
      <div role="status">
        {state.status === 'loading' && <p>Loading sightings</p>}
        {state.status === 'failed' && <p>Could not load sightings</p>}
      </div>
      {state.status === 'failed' && (
        <button type="button" onClick={tryAgain}>
          Try again
        </button>
      )}
      {state.status === 'ready' && <SightingGrid sightings={state.sightings} />}
    </section>
  );
}

/** Any list of sightings as cards, newest first. It does not know where they come from. */
function SightingGrid({ sightings }: { sightings: Sighting[] }) {
  const newestFirst = [...sightings].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return (
    <ul className="sighting-grid">
      {newestFirst.map((sighting) => (
        <SightingCard key={sighting.id} sighting={sighting} />
      ))}
    </ul>
  );
}

function SightingCard({ sighting }: { sighting: Sighting }) {
  return (
    <li className="card">
      <p className="card-text">{sighting.text}</p>
      <p className="card-meta">
        <span>{sighting.id}</span>
        <time dateTime={sighting.createdAt}>{formatTime(sighting.createdAt)}</time>
      </p>
    </li>
  );
}

// The layout, which a reader writes into src/App.css.
const layout = document.createElement('style');
layout.textContent = `
.sighting-grid {
  display: grid;
  gap: 16px;
  list-style: none;
}

@media (min-width: 720px) {
  .sighting-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.sighting-grid .card {
  height: 22rem;
}

.card-text {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
`;
document.head.append(layout);
