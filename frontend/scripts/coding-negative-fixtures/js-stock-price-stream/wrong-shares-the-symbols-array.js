// Wrong: returns its own symbols array, so a caller that changes it changes the board.
// Fails: returns a new symbols array that the caller can change freely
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
  #order = [];

  update(symbol, price, time) {
    checkUpdate(symbol, price, time);
    let stock = this.#bySymbol.get(symbol);
    if (stock === undefined) {
      stock = { prices: new Map(), latestTime: time };
      this.#bySymbol.set(symbol, stock);
      this.#order.push(symbol);
    }
    // A second update at the same time replaces the first: that is a correction.
    stock.prices.set(time, price);
    if (time > stock.latestTime) {
      stock.latestTime = time;
    }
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
    return this.#order;
  }
}
