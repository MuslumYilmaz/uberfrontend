// Wrong: rounds each time to a whole number, so 10.2 and 10.4 become one time and the second update corrects the first.
// Fails: accepts every finite time and keeps each one apart, negative and fractional times and times past 2^32 included
export default class PriceBoard {
  #stocks = new Map();

  update(symbol, price, time) {
    if (typeof symbol !== 'string' || symbol === '') {
      throw new TypeError('symbol must be a non-empty string');
    }
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
      throw new TypeError('price must be a finite number of 0 or more');
    }
    if (typeof time !== 'number' || !Number.isFinite(time)) {
      throw new TypeError('time must be a finite number');
    }
    const key = Math.round(time);
    let stock = this.#stocks.get(symbol);
    if (stock === undefined) {
      stock = { byTime: new Map(), newest: key };
      this.#stocks.set(symbol, stock);
    }
    stock.byTime.set(key, price);
    if (key > stock.newest) {
      stock.newest = key;
    }
  }

  latest(symbol) {
    const stock = this.#stocks.get(symbol);
    return stock === undefined ? null : stock.byTime.get(stock.newest);
  }

  high(symbol) {
    return this.#extreme(symbol, (a, b) => a > b);
  }

  low(symbol) {
    return this.#extreme(symbol, (a, b) => a < b);
  }

  #extreme(symbol, better) {
    const stock = this.#stocks.get(symbol);
    if (stock === undefined) {
      return null;
    }
    let best = null;
    for (const price of stock.byTime.values()) {
      if (best === null || better(price, best)) {
        best = price;
      }
    }
    return best;
  }

  symbols() {
    return [...this.#stocks.keys()];
  }
}
