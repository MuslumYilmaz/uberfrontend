// Wrong: the state keeps the label of the chosen place, too
// Fails: garden-guide-moved-place
import React, { useState } from 'react';
import type { Place } from './garden';

interface BreadcrumbProps {
  label: string;
  way: Place[];
  onChoose: (id: string) => void;
}

/** The way as a line of buttons. When it is long, three dots stand for the steps in the middle. */
function Breadcrumb({ way, label, onChoose }: BreadcrumbProps) {
  const isLong = way.length > 4;

  // A function that returns elements, and no component. So the buttons stay the same ones in the next render.
  const step = (place: Place) => (
    <li key={place.id}>
      <button
        type="button"
        aria-current={place === way[way.length - 1] ? 'true' : undefined}
        onClick={() => onChoose(place.id)}
      >
        {place === way[way.length - 1] ? label : place.label}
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

/** The way from this place down to the one with the id, both included. An empty list says: it is not here. */
function findWay(place: Place, id: string): Place[] {
  if (place.id === id) return [place];
  for (const child of place.children ?? []) {
    const rest = findWay(child, id);
    if (rest.length > 0) return [place, ...rest];
  }
  return [];
}

/** The id itself, or the id of the nearest parent that is still in the new data. */
function nearestRemaining(before: Place, now: Place, id: string): string {
  const remaining = findWay(before, id).filter((place) => findWay(now, place.id).length > 0);
  return (remaining[remaining.length - 1] ?? now).id;
}

interface MenuLevelProps {
  places: Place[];
  way: Place[];
  onPick: (id: string) => void;
}

/** One level of the menu. An open entry shows the next level with the same component. */
function MenuLevel({ places, way, onPick }: MenuLevelProps) {
  // The styles take the bullets away. With role="list", Safari still reads this as a list.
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

interface GardenGuideProps {
  garden: Place;
}

/** Shows the garden as a menu, and the way to the chosen place as a breadcrumb. */
export function GardenGuide({ garden }: GardenGuideProps) {
  const [chosenId, setChosenId] = useState(garden.id);
  const [label, setLabel] = useState(garden.label);
  const [lastGarden, setLastGarden] = useState(garden);

  if (garden !== lastGarden) {
    // Only the old plan says where a place was that is gone now.
    setLastGarden(garden);
    const id = nearestRemaining(lastGarden, garden, chosenId);
    if (id !== chosenId) choose(id);
  }

  const way = findWay(garden, chosenId);
  const parentId = way[way.length - 2]?.id ?? garden.id;

  function choose(id: string) {
    setChosenId(id);
    setLabel(findWay(garden, id).pop()?.label ?? label);
  }

  return (
    <div className="guide">
      <Breadcrumb way={way} label={label} onChoose={choose} />
      <div className="menu">
        <MenuLevel places={[garden]} way={way} onPick={(id) => choose(id === chosenId ? parentId : id)} />
      </div>
    </div>
  );
}
