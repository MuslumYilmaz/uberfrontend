// Wrong: rejects a time given as a string but converts everything else, so null, true and [] are taken as times instead of throwing a TypeError.
// Fails: rejects an update it cannot use with a TypeError and changes nothing
export default class PriceBoard {
  #stocks = new Map();

  update(symbol, price, time) {
    if (typeof symbol !== 'string' || symbol === '') {
      throw new TypeError('bad symbol');
    }
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
      throw new TypeError('bad price');
    }
    if (typeof time === 'string' || !Number.isFinite(Number(time))) {
      throw new TypeError('bad time');
    }
    let s = this.#stocks.get(symbol);
    if (s === undefined) {
      s = { prices: new Map(), latestTime: time };
      this.#stocks.set(symbol, s);
    }
    s.prices.set(time, price);
    if (time > s.latestTime) {
      s.latestTime = time;
    }
  }

  latest(symbol) {
    const s = this.#stocks.get(symbol);
    return s === undefined ? null : s.prices.get(s.latestTime);
  }

  high(symbol) {
    return this.#extreme(symbol, (p, best) => p > best);
  }

  low(symbol) {
    return this.#extreme(symbol, (p, best) => p < best);
  }

  #extreme(symbol, beats) {
    const s = this.#stocks.get(symbol);
    if (s === undefined) {
      return null;
    }
    let best = null;
    for (const p of s.prices.values()) {
      if (best === null || beats(p, best)) {
        best = p;
      }
    }
    return best;
  }

  symbols() {
    return [...this.#stocks.keys()];
  }
}