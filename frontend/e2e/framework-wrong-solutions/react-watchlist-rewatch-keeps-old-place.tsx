// Wrong (task 3): the watched state is a map from symbol to true or false, so a rewatched symbol goes back to its first place in the list.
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

const STORAGE_KEY = 'watchlist';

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
  // A map from symbol to whether it is watched. The list reads the keys, which keep the order of the first watch.
  const [watched, setWatched] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(loadWatched().map((symbol) => [symbol, true])),
  );
  const watchedSymbols = Object.keys(watched).filter((symbol) => watched[symbol]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.keys(watched).filter((symbol) => watched[symbol])));
  }, [watched]);

  const needle = query.trim().toLowerCase();
  const visible = INSTRUMENTS.filter(
    (instrument) => instrument.symbol.toLowerCase().includes(needle) || instrument.name.toLowerCase().includes(needle),
  );

  function toggle(symbol: string) {
    setWatched((current) => ({ ...current, [symbol]: !current[symbol] }));
  }

  return (
    <main className="watchlist">
      <header className="watchlist-header">
        <h1>Watchlist</h1>
        <p className="watch-count">Watching {watchedSymbols.length}</p>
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
                watched={Boolean(watched[instrument.symbol])}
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
          {watchedSymbols.map((symbol) => (
            <li key={symbol}>{symbol}</li>
          ))}
        </ol>
        <button type="button" className="clear-watched" disabled={watchedSymbols.length === 0} onClick={() => setWatched({})}>
          Clear
        </button>
      </section>
    </main>
  );
}
