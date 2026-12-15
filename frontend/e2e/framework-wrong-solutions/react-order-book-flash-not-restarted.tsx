// Wrong (task 3): a change during a flash does not restart its timer, so the flash ends at the time of the first change.
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

// Given code: the data, the stream and the render counter. Treat it as given.
type Side = 'buy' | 'sell';
type Order = { id: string; side: Side; priceCents: number; size: number };
type Trade = { id: string; side: Side; priceCents: number; size: number };

// How long a row stays highlighted after its latest change.
const FLASH_MS = 2000;
// Time between two messages of the trade stream.
const STREAM_MS = 350;

// The resting orders the page opens with. Prices are in cents, so no sum is ever a float.
const SEED_ORDERS: Order[] = [
  { id: 's1', side: 'sell', priceCents: 10150, size: 40 },
  { id: 's2', side: 'sell', priceCents: 10125, size: 15 },
  { id: 's3', side: 'sell', priceCents: 10075, size: 12 },
  { id: 's4', side: 'sell', priceCents: 10075, size: 10 },
  { id: 's5', side: 'sell', priceCents: 10050, size: 8 },
  { id: 'b1', side: 'buy', priceCents: 10000, size: 12 },
  { id: 'b2', side: 'buy', priceCents: 9975, size: 20 },
  { id: 'b3', side: 'buy', priceCents: 9975, size: 10 },
  { id: 'b4', side: 'buy', priceCents: 9950, size: 5 },
  { id: 'b5', side: 'buy', priceCents: 9900, size: 18 },
];

function formatPrice(cents: number): string {
  return (cents / 100).toFixed(2);
}

// 1,000 resting orders behind the best prices: sells from 101.55 up, buys from 98.95 down. The same orders every time.
function makeDeepBook(): Order[] {
  let seed = 7;
  const next = () => {
    seed = (seed * 48271) % 2147483647;
    return seed;
  };
  const orders: Order[] = [];
  for (let i = 0; i < 1000; i += 1) {
    const side: Side = i % 2 === 0 ? 'sell' : 'buy';
    const tick = next() % 500;
    const priceCents = side === 'sell' ? 10155 + tick : 9895 - tick;
    orders.push({ id: `d${i + 1}`, side, priceCents, size: 1 + (next() % 50) });
  }
  return orders;
}

// Counts the renders of the component that calls it. BookRow calls it and shows the count in data-renders: keep both.
function useRenderCount(): number {
  const renders = useRef(0);
  renders.current += 1;
  return renders.current;
}

// The trade stream's messages, in order. A later message with the same id updates that trade.
const TRADE_SCRIPT: Trade[] = [
  { id: 'T1', side: 'buy', priceCents: 9995, size: 4 },
  { id: 'T2', side: 'buy', priceCents: 9990, size: 6 },
  { id: 'T3', side: 'sell', priceCents: 10055, size: 3 },
  { id: 'T4', side: 'sell', priceCents: 10060, size: 9 },
  { id: 'T7', side: 'buy', priceCents: 9985, size: 2 },
  { id: 'T1', side: 'buy', priceCents: 9995, size: 7 },
  { id: 'T8', side: 'sell', priceCents: 10065, size: 5 },
  { id: 'T2', side: 'buy', priceCents: 9992, size: 11 },
  { id: 'T3', side: 'sell', priceCents: 10055, size: 1 },
  { id: 'T5', side: 'buy', priceCents: 9997, size: 8 },
  { id: 'T4', side: 'sell', priceCents: 10060, size: 12 },
  { id: 'T6', side: 'sell', priceCents: 10058, size: 4 },
];

// A simulated stream: calls onTrade with one message every STREAM_MS until the script ends.
// It returns a function that stops the stream.
function subscribeTrades(onTrade: (trade: Trade) => void): () => void {
  let index = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const send = () => {
    onTrade(TRADE_SCRIPT[index]);
    index += 1;
    timer = index < TRADE_SCRIPT.length ? setTimeout(send, STREAM_MS) : undefined;
  };
  timer = setTimeout(send, STREAM_MS);
  return () => clearTimeout(timer);
}

type BookOrder = Order & { seq: number };
type Level = { key: string; side: Side; priceCents: number; size: number; version: number };
type Errors = { side?: string; price?: string; size?: string };
type Entry = Trade & { column: Side };

const SEED_BOOK: BookOrder[] = SEED_ORDERS.map((order) => ({ ...order, seq: 0 }));
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;
const SIZE_PATTERN = /^\d+$/;

// One level per side and price: the sizes add up, and the version is the newest change among its orders.
function buildLevels(orders: BookOrder[]): { sells: Level[]; buys: Level[] } {
  const byKey = new Map<string, Level>();
  for (const order of orders) {
    const key = `${order.side}-${order.priceCents}`;
    const level = byKey.get(key);
    if (level) {
      level.size += order.size;
      level.version = Math.max(level.version, order.seq);
    } else {
      byKey.set(key, { key, side: order.side, priceCents: order.priceCents, size: order.size, version: order.seq });
    }
  }
  const levels = [...byKey.values()];
  const highestFirst = (a: Level, b: Level) => b.priceCents - a.priceCents;
  return {
    sells: levels.filter((level) => level.side === 'sell').sort(highestFirst),
    buys: levels.filter((level) => level.side === 'buy').sort(highestFirst),
  };
}

function validate(side: string, price: string, size: string, lowestSell?: number, highestBuy?: number): Errors {
  const errors: Errors = {};
  if (side !== 'buy' && side !== 'sell') errors.side = 'Choose buy or sell.';
  const priceText = price.trim();
  const cents = PRICE_PATTERN.test(priceText) ? Math.round(Number(priceText) * 100) : 0;
  if (cents <= 0) errors.price = 'Enter a price above 0 with at most two decimals.';
  else if (side === 'buy' && lowestSell !== undefined && cents >= lowestSell) errors.price = 'A buy must be priced below the lowest sell.';
  else if (side === 'sell' && highestBuy !== undefined && cents <= highestBuy) errors.price = 'A sell must be priced above the highest buy.';
  const sizeText = size.trim();
  if (!SIZE_PATTERN.test(sizeText) || Number(sizeText) <= 0) errors.size = 'Enter a whole number of units above 0.';
  return errors;
}

type BookRowProps = { side: Side; priceCents: number; size: number; version: number };

// Memoized on plain values, so a row renders again only when its own level changes.
const BookRow = memo(function BookRow({ side, priceCents, size, version }: BookRowProps) {
  const renders = useRenderCount();
  const [flashing, setFlashing] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (version === 0) return;
    setFlashing(true);
    if (timer.current !== undefined) return;
    timer.current = setTimeout(() => {
      timer.current = undefined;
      setFlashing(false);
    }, FLASH_MS);
  }, [version]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <tr className={`level ${side}${flashing ? ' flash' : ''}`} data-renders={renders}>
      <td className="price">{formatPrice(priceCents)}</td>
      <td className="size">{size}</td>
    </tr>
  );
});

function TradeColumns() {
  // Every trade once, in the order it first arrived; its column is stored on it.
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(
    () =>
      subscribeTrades((trade) => {
        setEntries((current) => {
          const index = current.findIndex((entry) => entry.id === trade.id);
          if (index === -1) return [...current, { ...trade, column: trade.side }];
          const next = current.slice();
          next[index] = { ...trade, column: current[index].column };
          return next;
        });
      }),
    [],
  );

  function move(id: string) {
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, column: entry.column === 'buy' ? 'sell' : 'buy' } : entry)),
    );
  }

  function column(side: Side) {
    const other = side === 'buy' ? 'sells' : 'buys';
    return entries
      .filter((entry) => entry.column === side)
      .reverse()
      .map((entry) => (
        <li key={entry.id} className="entry" data-id={entry.id}>
          <span className="entry-id">{entry.id}</span>
          <span className="entry-price">{formatPrice(entry.priceCents)}</span>
          <span className="entry-size">{entry.size}</span>
          <button type="button" aria-label={`Move ${entry.id} to ${other}`} onClick={() => move(entry.id)}>
            Move to {other}
          </button>
        </li>
      ));
  }

  return (
    <section className="stream" aria-label="Trade stream">
      <div className="stream-column">
        <h2>Buys</h2>
        <ul className="buys-column">{column('buy')}</ul>
      </div>
      <div className="stream-column">
        <h2>Sells</h2>
        <ul className="sells-column">{column('sell')}</ul>
      </div>
    </section>
  );
}

export default function App() {
  const [orders, setOrders] = useState<BookOrder[]>(SEED_BOOK);
  const [side, setSide] = useState('');
  const [price, setPrice] = useState('');
  const [size, setSize] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [deepLoaded, setDeepLoaded] = useState(false);
  const nextSeq = useRef(1);

  const { sells, buys } = useMemo(() => buildLevels(orders), [orders]);

  function addOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(side, price, size, sells[sells.length - 1]?.priceCents, buys[0]?.priceCents);
    setErrors(found);
    if (found.side || found.price || found.size) return;
    const seq = nextSeq.current;
    nextSeq.current += 1;
    const order: BookOrder = {
      id: `o${seq}`,
      side: side as Side,
      priceCents: Math.round(Number(price.trim()) * 100),
      size: Number(size.trim()),
      seq,
    };
    setOrders((current) => [...current, order]);
    setPrice('');
    setSize('');
  }

  function loadDeepBook() {
    setDeepLoaded(true);
    setOrders((current) => [...current, ...makeDeepBook().map((order) => ({ ...order, seq: 0 }))]);
  }

  const row = (level: Level) => (
    <BookRow key={level.key} side={level.side} priceCents={level.priceCents} size={level.size} version={level.version} />
  );

  return (
    <main className="exchange">
      <section className="order-book" aria-label="Order book">
        <h1>Order book</h1>
        <form className="add-order" noValidate onSubmit={addOrder}>
          <label>
            Side
            <select className="side" value={side} onChange={(event) => setSide(event.target.value)}>
              <option value="">Choose a side</option>
              <option value="buy">Buy</option>
              <option value="sell">Sell</option>
            </select>
          </label>
          {errors.side && <p className="side-error">{errors.side}</p>}
          <label>
            Price
            <input className="price" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} />
          </label>
          {errors.price && <p className="price-error">{errors.price}</p>}
          <label>
            Size
            <input className="size" inputMode="numeric" value={size} onChange={(event) => setSize(event.target.value)} />
          </label>
          {errors.size && <p className="size-error">{errors.size}</p>}
          <button type="submit">Add order</button>
        </form>
        <button type="button" className="load-deep" disabled={deepLoaded} onClick={loadDeepBook}>
          Load 1,000 orders
        </button>
        <table className="book">
          <thead>
            <tr>
              <th scope="col">Price</th>
              <th scope="col">Size</th>
            </tr>
          </thead>
          <tbody>
            {sells.map(row)}
            {buys.map(row)}
          </tbody>
        </table>
      </section>
      <TradeColumns />
    </main>
  );
}
