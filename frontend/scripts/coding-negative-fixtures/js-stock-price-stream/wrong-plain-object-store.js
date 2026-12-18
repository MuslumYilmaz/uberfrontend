// Wrong: keeps symbols as keys of a plain object, so __proto__ cannot be stored and integer-like symbols such as 10 and 9 come back in numeric order.
// Fails: keeps any non-empty string as its own symbol, such as __proto__, 10, 9 or a single space
export default class PriceBoard {
  #data = {};

  #has(symbol) {
    return Object.prototype.hasOwnProperty.call(this.#data, symbol);
  }

  update(symbol, price, time) {
    if (typeof symbol !== 'string' || symbol === '') throw new TypeError('symbol');
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) throw new TypeError('price');
    if (typeof time !== 'number' || !Number.isFinite(time)) throw new TypeError('time');
    if (!this.#has(symbol)) {
      this.#data[symbol] = { prices: new Map(), latestTime: time };
    }
    const stock = this.#data[symbol];
    stock.prices.set(time, price);
    if (time > stock.latestTime) stock.latestTime = time;
  }

  latest(symbol) {
    if (!this.#has(symbol)) return null;
    const stock = this.#data[symbol];
    return stock.prices.get(stock.latestTime);
  }

  high(symbol) {
    if (!this.#has(symbol)) return null;
    let best = null;
    for (const price of this.#data[symbol].prices.values()) {
      if (best === null || price > best) best = price;
    }
    return best;
  }

  low(symbol) {
    if (!this.#has(symbol)) return null;
    let best = null;
    for (const price of this.#data[symbol].prices.values()) {
      if (best === null || price < best) best = price;
    }
    return best;
  }

  symbols() {
    return Object.keys(this.#data);
  }
}