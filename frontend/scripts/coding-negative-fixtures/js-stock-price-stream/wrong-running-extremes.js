// Wrong: keeps a running high and low, which a correction can never lower or raise again.
// Fails: drops a corrected price from the highest and lowest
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
  #bySymbol = new Map();

  update(symbol, price, time) {
    checkUpdate(symbol, price, time);
    let stock = this.#bySymbol.get(symbol);
    if (stock === undefined) {
      stock = { prices: new Map(), latestTime: time, high: price, low: price };
      this.#bySymbol.set(symbol, stock);
    }
    stock.prices.set(time, price);
    if (time > stock.latestTime) {
      stock.latestTime = time;
    }
    // Running extremes: cheap, but a correction can never lower the high or raise the low again.
    stock.high = Math.max(stock.high, price);
    stock.low = Math.min(stock.low, price);
  }

  latest(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : stock.prices.get(stock.latestTime);
  }

  high(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : stock.high;
  }

  low(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : stock.low;
  }

  symbols() {
    return [...this.#bySymbol.keys()];
  }
}
