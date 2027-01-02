// Wrong: a long way draws the garden from another place in the code, so its button is a new one after a click
import React, { useState } from 'react';
import type { Place } from './garden';

function findWay(place: Place, id: string): Place[] {
  if (place.id === id) return [place];
  for (const child of place.children ?? []) {
    const rest = findWay(child, id);
    if (rest.length > 0) return [place, ...rest];
  }
  return [];
}

export function GardenGuide({ garden }: { garden: Place }) {
  const [chosenId, setChosenId] = useState(garden.id);
  const [lastGarden, setLastGarden] = useState(garden);

  if (garden !== lastGarden) {
    setLastGarden(garden);
    const kept = findWay(lastGarden, chosenId).reverse().find((place) => findWay(garden, place.id).length > 0);
    setChosenId(kept ? kept.id : garden.id);
  }

  const way = findWay(garden, chosenId);
  const current = way[way.length - 1];
  const isLong = way.length > 4;

  const step = (place: Place) => (
    <li key={place.id}>
      <button type="button" aria-current={place === current ? 'true' : undefined} onClick={() => setChosenId(place.id)}>
        {place.label}
      </button>
    </li>
  );

  const renderEntry = (place: Place) => {
    const children = place.children ?? [];
    const open = way.includes(place);
    return (
      <li key={place.id}>
        <button
          type="button"
          aria-expanded={children.length ? open : undefined}
          aria-current={place === current ? 'true' : undefined}
          onClick={() => setChosenId(place.id === chosenId && way.length > 1 ? way[way.length - 2].id : place.id)}
        >
          {place.label}
        </button>
        {open && children.length > 0 && <ul>{children.map(renderEntry)}</ul>}
      </li>
    );
  };

  return (
    <div className="guide">
      <nav className="way" aria-label="You are here">
        <ol>
          {isLong && step(way[0])}
          {isLong && <li>…</li>}
          {way.slice(isLong ? -2 : 0).map(step)}
        </ol>
      </nav>
      <div className="menu">
        <ul>{renderEntry(garden)}</ul>
      </div>
    </div>
  );
}
