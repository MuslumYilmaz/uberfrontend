// Wrong: the state keeps the chosen object, and a new plan has other objects
// Fails: garden-guide-moved-place, garden-guide-place-is-gone
import React, { useState } from 'react';
import type { Place } from './garden';

interface BreadcrumbProps {
  way: Place[];
  onChoose: (place: Place) => void;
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
        onClick={() => onChoose(place)}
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

/** The way from this place down to the one with the id, both included. An empty list says: it is not here. */
function findWay(place: Place, wanted: Place): Place[] {
  if (place === wanted) return [place];
  for (const child of place.children ?? []) {
    const rest = findWay(child, wanted);
    if (rest.length > 0) return [place, ...rest];
  }
  return [];
}

interface MenuLevelProps {
  places: Place[];
  way: Place[];
  onPick: (place: Place) => void;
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
              onClick={() => onPick(place)}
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
  const [chosen, setChosen] = useState(garden);

  const found = findWay(garden, chosen);
  const way = found.length > 0 ? found : [garden];
  const parent = way[way.length - 2] ?? garden;

  return (
    <div className="guide">
      <Breadcrumb way={way} onChoose={setChosen} />
      <div className="menu">
        <MenuLevel places={[garden]} way={way} onPick={(place) => setChosen(place === way[way.length - 1] ? parent : place)} />
      </div>
    </div>
  );
}
