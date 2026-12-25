// Wrong: the local sightings as cards, and no request at all.
import React from 'react';
import { formatTime, localSightings, type Sighting } from './sightings';

export function Feed() {
  return <SightingGrid sightings={localSightings} />;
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
