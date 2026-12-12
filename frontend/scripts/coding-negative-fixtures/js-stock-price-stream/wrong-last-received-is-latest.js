// Wrong: treats the update received last as the latest, so a late update overwrites a newer price.
// Fails: returns the price with the greatest time, in whatever order updates arrive
// Fails: treats a second update at the same time as a correction
// Fails: keeps symbols apart and lists them in the order first seen
// Fails: tracks the highest and lowest price across every time, late updates included
// Fails: drops a corrected price from the highest and lowest
// Fails: keeps a price of 0 as a real price
// Fails: rejects an update it cannot use with a TypeError and changes nothing
// Fails: matches latest, high and low after shuffled times and corrections on a generated stream
// Fails: handles 100,000 updates across 1,000 symbols, and 100,000 for one symbol, half of them corrections
function checkUpdate(symbol, price, time) {
  if (typeof symbol !== 'string' || symbol === '') {
    throw new TypeError('update expects a non-empty string symbol');
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw new TypeError('update expects a finite price of 0 or more');
  }
  if (typeof time !== 'number' || !Number.isFinite(time)) {
    throw new TypeError('update expects a finite time');
  }
}

export default class PriceBoard {
  // symbol -> { prices: Map of time -> price, latestTime }; a Map keeps symbols in first-seen order.
  #bySymbol = new Map();

  update(symbol, price, time) {
    checkUpdate(symbol, price, time);
    let stock = this.#bySymbol.get(symbol);
    if (stock === undefined) {
      stock = { prices: new Map(), latestTime: time };
      this.#bySymbol.set(symbol, stock);
    }
    // A second update at the same time replaces the first: that is a correction.
    stock.prices.set(time, price);
    stock.latestTime = time;
  }

  latest(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : stock.prices.get(stock.latestTime);
  }

  high(symbol) {
    return this.#extreme(symbol, (price, best) => price > best);
  }

  low(symbol) {
    return this.#extreme(symbol, (price, best) => price < best);
  }

  // Scans the current price of every time, so a corrected price never lingers.
  #extreme(symbol, beats) {
    const stock = this.#bySymbol.get(symbol);
    if (stock === undefined) {
      return null;
    }
    let best = null;
    for (const price of stock.prices.values()) {
      if (best === null || beats(price, best)) {
        best = price;
      }
    }
    return best;
  }

  symbols() {
    return [...this.#bySymbol.keys()];
  }
}
