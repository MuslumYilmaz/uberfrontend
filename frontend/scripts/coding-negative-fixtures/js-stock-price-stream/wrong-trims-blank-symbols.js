// Wrong: rejects a symbol of only spaces through trim(), although any non-empty string is a symbol.
// Fails: keeps any non-empty string as its own symbol, such as __proto__, 10, 9 or a single space
export default class PriceBoard {
  #bySymbol = new Map();

  update(symbol, price, time) {
    if (typeof symbol !== 'string' || symbol.trim() === '') {
      throw new TypeError('update expects a non-empty string symbol');
    }
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
      throw new TypeError('update expects a finite price of 0 or more');
    }
    if (typeof time !== 'number' || !Number.isFinite(time)) {
      throw new TypeError('update expects a finite time');
    }
    let stock = this.#bySymbol.get(symbol);
    if (stock === undefined) {
      stock = { prices: new Map(), latestTime: time };
      this.#bySymbol.set(symbol, stock);
    }
    stock.prices.set(time, price);
    if (time > stock.latestTime) stock.latestTime = time;
  }

  latest(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : stock.prices.get(stock.latestTime);
  }

  high(symbol) {
    const stock = this.#bySymbol.get(symbol);
    if (stock === undefined) return null;
    let best = null;
    for (const price of stock.prices.values()) {
      if (best === null || price > best) best = price;
    }
    return best;
  }

  low(symbol) {
    const stock = this.#bySymbol.get(symbol);
    if (stock === undefined) return null;
    let best = null;
    for (const price of stock.prices.values()) {
      if (best === null || price < best) best = price;
    }
    return best;
  }

  symbols() {
    return [...this.#bySymbol.keys()];
  }
}