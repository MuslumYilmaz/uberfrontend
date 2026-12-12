// Wrong: counts prices in a multiset but adds a price again when the same update arrives twice, so a later correction leaves the old price in high and low.
// Fails: drops a corrected price from the highest and lowest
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
    let stock = this.#stocks.get(symbol);
    if (stock === undefined) {
      stock = { byTime: new Map(), counts: new Map(), newest: time };
      this.#stocks.set(symbol, stock);
    }
    const old = stock.byTime.get(time);
    stock.byTime.set(time, price);
    if (time > stock.newest) {
      stock.newest = time;
    }
    // Bug: when the same price is sent again for this time, the decrement is skipped but the increment is not.
    if (old !== undefined && old !== price) {
      const left = stock.counts.get(old) - 1;
      if (left === 0) {
        stock.counts.delete(old);
      } else {
        stock.counts.set(old, left);
      }
    }
    stock.counts.set(price, (stock.counts.get(price) ?? 0) + 1);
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
    for (const price of stock.counts.keys()) {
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
