// Wrong: it goes down the old way from the garden and stops at the first place that is gone
import React, { useState } from 'react';
import type { Place } from './garden';

interface BreadcrumbProps {
  way: Place[];
  onChoose: (id: string) => void;
}

/** The way as a line of buttons. When it is long, three dots stand for the steps in the middle. */
function Breadcrumb({ way, onChoose }: BreadcrumbProps) {
  const isLong = way.length > 4;

  // A function that returns elements, and no component. So the buttons stay the same ones in the next render.
  const step = (place: Place) => (
    <li key={place.id}>
      <button
        type="button"
        aria-current={place === way[way.length - 1] ? 'true' : undefined}
        onClick={() => onChoose(place.id)}
      >
        {place.label}
      </button>
    </li>
  );

  return (
    <nav className="way" aria-label="You are here">
      <ol role="list">
        {step(way[0])}
        {isLong && <li>…</li>}
        {way.slice(isLong ? -2 : 1).map(step)}
      </ol>
    </nav>
  );
}

function findWay(place: Place, id: string): Place[] {
  if (place.id === id) return [place];
  for (const child of place.children ?? []) {
    const rest = findWay(child, id);
    if (rest.length > 0) return [place, ...rest];
  }
  return [];
}

function keptPlace(before: Place, now: Place, id: string): string {
  let kept = now.id;
  for (const place of findWay(before, id)) {
    if (findWay(now, place.id).length === 0) break;
    kept = place.id;
  }
  return kept;
}

function MenuLevel({ places, way, onPick }: { places: Place[]; way: Place[]; onPick: (id: string) => void }) {
  return (
    <ul role="list">
      {places.map((place) => {
        const children = place.children ?? [];
        const isOpen = children.length > 0 && way.includes(place);
        return (
          <li key={place.id}>
            <button
              type="button"
              aria-expanded={children.length > 0 ? isOpen : undefined}
              aria-current={place === way[way.length - 1] ? 'true' : undefined}
              onClick={() => onPick(place.id)}
            >
              {place.label}
            </button>
            {isOpen && <MenuLevel places={children} way={way} onPick={onPick} />}
          </li>
        );
      })}
    </ul>
  );
}

export function GardenGuide({ garden }: { garden: Place }) {
  const [chosenId, setChosenId] = useState(garden.id);
  const [lastGarden, setLastGarden] = useState(garden);

  if (garden !== lastGarden) {
    setLastGarden(garden);
    setChosenId(keptPlace(lastGarden, garden, chosenId));
  }

  const way = findWay(garden, chosenId);
  const parentId = way[way.length - 2]?.id ?? garden.id;

  return (
    <div className="guide">
      <Breadcrumb way={way} onChoose={setChosenId} />
      <div className="menu">
        <MenuLevel places={[garden]} way={way} onPick={(id) => setChosenId(id === chosenId ? parentId : id)} />
      </div>
    </div>
  );
}
