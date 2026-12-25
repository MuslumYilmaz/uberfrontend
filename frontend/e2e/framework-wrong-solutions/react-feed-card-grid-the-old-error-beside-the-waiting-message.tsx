// Wrong: the old error stays on the page while the next request runs.
import React, { useEffect, useState } from 'react';
import { fetchSightings } from './api';
import { formatTime, type Sighting } from './sightings';

export function Feed() {
  const [sightings, setSightings] = useState<Sighting[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setSightings(await fetchSightings());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  return (
    <section>
      {loading && <p role="status">Loading sightings</p>}
      {error && <p role="alert">Could not load sightings</p>}
      {error && <button onClick={load}>Try again</button>}
      {sightings && <SightingGrid sightings={sightings} />}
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
`;
document.head.append(layout);
