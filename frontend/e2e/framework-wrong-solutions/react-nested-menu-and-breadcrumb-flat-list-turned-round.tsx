// Wrong: the children go on the stack from the first to the last, so the last one comes off first
// Fails: garden-guide-opens, garden-guide-one-way-open, garden-guide-same-label, garden-guide-second-click, garden-guide-steps-back, garden-guide-long-way, garden-guide-moved-place, garden-guide-place-is-gone, garden-guide-focus
import React, { useMemo, useState } from 'react';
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

type Entries = Map<string, { place: Place; parentId: string | null }>;

/** Every place with the id of its parent. One walk through the data, with a list of the places that still wait. */
function listEntries(garden: Place): Entries {
  const entries: Entries = new Map([[garden.id, { place: garden, parentId: null }]]);
  const waiting = [garden];
  while (waiting.length > 0) {
    const place = waiting.pop()!;
    for (const child of place.children ?? []) {
      entries.set(child.id, { place: child, parentId: place.id });
      waiting.push(child);
    }
  }
  return entries;
}

/** The way to a place: from parent to parent, up to the garden. */
function wayTo(entries: Entries, id: string): Place[] {
  const way: Place[] = [];
  let entry = entries.get(id);
  while (entry) {
    way.unshift(entry.place);
    entry = entry.parentId === null ? undefined : entries.get(entry.parentId);
  }
  return way;
}

/** The entries that the menu shows, from top to bottom. */
function visibleRows(garden: Place, way: Place[]) {
  const rows: Array<{ place: Place; level: number }> = [];
  const stack = [{ place: garden, level: 1 }];
  while (stack.length > 0) {
    const row = stack.pop()!;
    rows.push(row);
    if (!way.includes(row.place)) continue;
    // The last one on the stack comes off first, so the children go on it from the last to the first.
    for (const child of (row.place.children ?? [])) stack.push({ place: child, level: row.level + 1 });
  }
  return rows;
}

interface GardenGuideProps {
  garden: Place;
}

export function GardenGuide({ garden }: GardenGuideProps) {
  const [chosenId, setChosenId] = useState(garden.id);
  const [lastGarden, setLastGarden] = useState(garden);
  const entries = useMemo(() => listEntries(garden), [garden]);

  if (garden !== lastGarden) {
    // Only the old plan says where a place was that is gone now.
    setLastGarden(garden);
    const remaining = wayTo(listEntries(lastGarden), chosenId).filter((place) => entries.has(place.id));
    setChosenId((remaining[remaining.length - 1] ?? garden).id);
  }

  const way = wayTo(entries, chosenId);
  const parentId = entries.get(chosenId)?.parentId ?? garden.id;

  return (
    <div className="guide">
      <Breadcrumb way={way} onChoose={setChosenId} />
      <div className="menu">
        <ul role="list">
          {visibleRows(garden, way).map(({ place, level }) => (
            <li key={place.id} aria-level={level} style={{ marginLeft: (level - 1) * 20 }}>
              <button
                type="button"
                aria-expanded={place.children?.length ? way.includes(place) : undefined}
                aria-current={place.id === chosenId ? 'true' : undefined}
                onClick={() => setChosenId(place.id === chosenId ? parentId : place.id)}
              >
                {place.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
