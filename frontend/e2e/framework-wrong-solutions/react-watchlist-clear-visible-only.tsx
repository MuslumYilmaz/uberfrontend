// Wrong (task 3): Clear unwatches only the rows the search shows, so a watched row that the search hides stays watched.
import React, { useEffect, useState } from 'react';
import './App.css';

/** One instrument of the watchlist. The instruments, their prices and their changes are made up. */
export type Instrument = { symbol: string; name: string; sector: string; price: number; change: number };

export const INSTRUMENTS: Instrument[] = [
  { symbol: 'QFS', name: 'Quillfeather Systems', sector: 'Technology', price: 182.4, change: 1.25 },
  { symbol: 'HLB', name: 'Harborlight Bank', sector: 'Financials', price: 41.15, change: -0.4 },
  { symbol: 'CFM', name: 'Copperfen Mining', sector: 'Materials', price: 23.8, change: 2.1 },
  { symbol: 'BML', name: 'Brightmoor Labs', sector: 'Health Care', price: 67.05, change: -1.75 },
  { symbol: 'SMS', name: 'Saltmarsh Shipping', sector: 'Industrials', price: 15.6, change: 0.35 },
  { symbol: 'LGP', name: 'Lumengrid Power', sector: 'Utilities', price: 54.9, change: 0 },
  { symbol: 'VRF', name: 'Valley Row Farms', sector: 'Consumer Staples', price: 33.25, change: 0.8 },
  { symbol: 'ORF', name: 'Orbital Freight', sector: 'Industrials', price: 98.1, change: -0.65 },
];

/** A change in percent with its sign: +1.25%, -0.40% or 0.00%. */
export function formatChange(change: number): string {
  return `${change > 0 ? '+' : ''}${change.toFixed(2)}%`;
}

/** The localStorage key that keeps the watched symbols between visits. */
const STORAGE_KEY = 'watchlist';

/** The saved symbols that are still in the list, in their saved order. A value that cannot be read starts empty. */
function loadWatched(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    const known = new Set(INSTRUMENTS.map((instrument) => instrument.symbol));
    return [...new Set(saved.filter((symbol): symbol is string => typeof symbol === 'string' && known.has(symbol)))];
  } catch {
    return [];
  }
}

type InstrumentRowProps = {
  instrument: Instrument;
  watched: boolean;
  onToggle: (symbol: string) => void;
};

export function InstrumentRow({ instrument, watched, onToggle }: InstrumentRowProps) {
  return (
    <tr className="instrument" data-symbol={instrument.symbol} data-watched={watched}>
      <td className="symbol">{instrument.symbol}</td>
      <td className="name">{instrument.name}</td>
      <td className="sector">{instrument.sector}</td>
      <td className="price">{instrument.price.toFixed(2)}</td>
      <td className={instrument.change < 0 ? 'change down' : 'change up'}>{formatChange(instrument.change)}</td>
      <td>
        <button
          type="button"
          className="watch"
          aria-label={`Watch ${instrument.symbol}`}
          aria-pressed={watched}
          onClick={() => onToggle(instrument.symbol)}
        >
          Watch
        </button>
      </td>
    </tr>
  );
}

export default function App() {
  const [query, setQuery] = useState('');
  // The watched symbols in the order they were watched. The saved list is read once, on the first render.
  const [watched, setWatched] = useState<string[]>(loadWatched);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watched));
  }, [watched]);

  const needle = query.trim().toLowerCase();
  const visible = INSTRUMENTS.filter(
    (instrument) => instrument.symbol.toLowerCase().includes(needle) || instrument.name.toLowerCase().includes(needle),
  );

  function clearVisible() {
    const shown = new Set(visible.map((instrument) => instrument.symbol));
    setWatched((current) => current.filter((symbol) => !shown.has(symbol)));
  }

  function toggle(symbol: string) {
    setWatched((current) =>
      current.includes(symbol) ? current.filter((watchedSymbol) => watchedSymbol !== symbol) : [...current, symbol],
    );
  }

  return (
    <main className="watchlist">
      <header className="watchlist-header">
        <h1>Watchlist</h1>
        <p className="watch-count">Watching {watched.length}</p>
      </header>
      <input
        className="search"
        type="search"
        placeholder="Search by symbol or name"
        aria-label="Search by symbol or name"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="table-wrap">
        <table className="instruments">
          <thead>
            <tr>
              <th scope="col">Symbol</th>
              <th scope="col">Name</th>
              <th scope="col">Sector</th>
              <th scope="col">Price</th>
              <th scope="col">Change</th>
              <th scope="col">
                <span className="visually-hidden">Watch</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((instrument) => (
              <InstrumentRow
                key={instrument.symbol}
                instrument={instrument}
                watched={watched.includes(instrument.symbol)}
                onToggle={toggle}
              />
            ))}
          </tbody>
        </table>
      </div>
      {visible.length === 0 && <p className="empty">No instruments match your search.</p>}
      <section className="watched" aria-labelledby="watched-heading">
        <h2 id="watched-heading">Watched</h2>
        <ol className="watched-list">
          {watched.map((symbol) => (
            <li key={symbol}>{symbol}</li>
          ))}
        </ol>
        <button type="button" className="clear-watched" disabled={watched.length === 0} onClick={clearVisible}>
          Clear
        </button>
      </section>
    </main>
  );
}
