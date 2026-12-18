// Wrong: keeps each symbol's prices in a Set without counts, so correcting one time deletes a price that another time still holds.
// Fails: drops a corrected price from the highest and lowest
export default class PriceBoard {
  #stocks = new Map();

  update(symbol, price, time) {
    if (typeof symbol !== 'string' || symbol === '') throw new TypeError('symbol');
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) throw new TypeError('price');
    if (typeof time !== 'number' || !Number.isFinite(time)) throw new TypeError('time');
    let stock = this.#stocks.get(symbol);
    if (stock === undefined) {
      stock = { byTime: new Map(), latestTime: time, values: new Set() };
      this.#stocks.set(symbol, stock);
    }
    if (stock.byTime.has(time)) {
      stock.values.delete(stock.byTime.get(time));
    }
    stock.byTime.set(time, price);
    stock.values.add(price);
    if (time > stock.latestTime) stock.latestTime = time;
  }

  latest(symbol) {
    const stock = this.#stocks.get(symbol);
    return stock === undefined ? null : stock.byTime.get(stock.latestTime);
  }

  high(symbol) {
    const stock = this.#stocks.get(symbol);
    if (stock === undefined) return null;
    let best = null;
    for (const value of stock.values) {
      if (best === null || value > best) best = value;
    }
    return best;
  }

  low(symbol) {
    const stock = this.#stocks.get(symbol);
    if (stock === undefined) return null;
    let best = null;
    for (const value of stock.values) {
      if (best === null || value < best) best = value;
    }
    return best;
  }

  symbols() {
    return [...this.#stocks.keys()];
  }
}