// Wrong (task 3): focus moves in an effect on the current id, so a second click on the current entry does nothing.
import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

export type Block = { type: 'h1' | 'h2' | 'h3' | 'p'; text: string };

/** Given: the document, top to bottom. */
export const DOC: Block[] = [
  { type: 'h1', text: 'Trip plan' },
  { type: 'p', text: 'Three days in Lisbon, by train from Porto.' },
  { type: 'h2', text: 'Overview' },
  { type: 'p', text: 'Arrive on Friday morning and leave on Sunday night.' },
  { type: 'h2', text: 'Day one' },
  { type: 'h3', text: 'Morning' },
  { type: 'p', text: 'Walk up to the castle before the crowds.' },
  { type: 'h3', text: 'Evening' },
  { type: 'p', text: 'Dinner by the river.' },
  { type: 'h2', text: 'Day two' },
  { type: 'h3', text: 'Overview' },
  { type: 'p', text: 'A slow day: a museum and a long lunch.' },
  { type: 'h2', text: '' },
  { type: 'p', text: 'Ideas for Sunday go here.' },
  { type: 'h1', text: 'Packing list' },
  { type: 'h3', text: 'Documents' },
  { type: 'p', text: 'Passport and train tickets.' },
];

/** Given: a heading's text as an id, such as day-one for Day one. Two headings with the same text get the same one. */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type Entry = { id: string; text: string; level: number; children: Entry[] };

/** The id of every block in document order: null for paragraphs and empty headings, -2, -3 and on for repeats. */
function headingIds(blocks: Block[]): Array<string | null> {
  const seen = new Map<string, number>();
  return blocks.map((block) => {
    if (block.type === 'p' || block.text.trim() === '') return null;
    const base = slugify(block.text);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  });
}

/** The outline as a tree: each heading goes under the nearest heading above it of a higher level. */
function buildOutline(blocks: Block[], ids: Array<string | null>): Entry[] {
  const top: Entry[] = [];
  const open: Entry[] = [];
  blocks.forEach((block, index) => {
    const id = ids[index];
    if (id === null) return;
    const entry: Entry = { id, text: block.text, level: Number(block.type.slice(1)), children: [] };
    while (open.length > 0 && open[open.length - 1].level >= entry.level) open.pop();
    (open.length > 0 ? open[open.length - 1].children : top).push(entry);
    open.push(entry);
  });
  return top;
}

export default function App() {
  const ids = useMemo(() => headingIds(DOC), []);
  const outline = useMemo(() => buildOutline(DOC, ids), [ids]);
  const [current, setCurrent] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const go = (id: string) => {
    const heading = document.getElementById(id);
    heading?.scrollIntoView({ block: 'start' });
    setCurrent(id);
  };

  useEffect(() => {
    if (current) document.getElementById(current)?.focus();
  }, [current]);

  const toggle = (id: string) => {
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderEntries = (entries: Entry[]): React.ReactNode => (
    <ul>
      {entries.map((entry) => {
        const expanded = !collapsed.has(entry.id);
        return (
          <li key={entry.id}>
            {entry.children.length > 0 && (
              <button
                type="button"
                className="toggle"
                aria-expanded={expanded}
                aria-label={`Sub-headings of ${entry.text}`}
                onClick={() => toggle(entry.id)}
              >
                {expanded ? '▾' : '▸'}
              </button>
            )}
            <button
              type="button"
              className="entry"
              aria-current={current === entry.id ? 'location' : undefined}
              onClick={() => go(entry.id)}
            >
              {entry.text}
            </button>
            {entry.children.length > 0 && expanded && renderEntries(entry.children)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <main className="page">
      <nav className="outline" aria-label="Outline">
        <h2 className="outline-title">Outline</h2>
        {renderEntries(outline)}
      </nav>
      <article className="doc">
        {DOC.map((block, index) => {
          if (block.type === 'p') return <p key={index}>{block.text}</p>;
          const Heading = block.type;
          return (
            <Heading key={index} id={ids[index] ?? undefined} tabIndex={-1}>
              {block.text}
            </Heading>
          );
        })}
      </article>
    </main>
  );
}
