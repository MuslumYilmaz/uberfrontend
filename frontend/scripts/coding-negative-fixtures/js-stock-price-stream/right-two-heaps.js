// Right: two heaps per symbol with lazy deletion of corrected prices.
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

// A binary heap of [price, time] pairs; `before(a, b)` is true when a belongs nearer the top.
class Heap {
  #items = [];

  constructor(before) {
    this.before = before;
  }

  get size() {
    return this.#items.length;
  }

  peek() {
    return this.#items[0];
  }

  push(item) {
    const items = this.#items;
    items.push(item);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.before(items[i], items[parent])) {
        break;
      }
      [items[i], items[parent]] = [items[parent], items[i]];
      i = parent;
    }
  }

  pop() {
    const items = this.#items;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = left + 1;
        let best = i;
        if (left < items.length && this.before(items[left], items[best])) {
          best = left;
        }
        if (right < items.length && this.before(items[right], items[best])) {
          best = right;
        }
        if (best === i) {
          break;
        }
        [items[i], items[best]] = [items[best], items[i]];
        i = best;
      }
    }
    return top;
  }
}

export default class PriceBoard {
  #bySymbol = new Map();

  update(symbol, price, time) {
    checkUpdate(symbol, price, time);
    let stock = this.#bySymbol.get(symbol);
    if (stock === undefined) {
      stock = {
        prices: new Map(),
        latestTime: time,
        highs: new Heap((a, b) => a[0] > b[0]),
        lows: new Heap((a, b) => a[0] < b[0]),
      };
      this.#bySymbol.set(symbol, stock);
    }
    stock.prices.set(time, price);
    if (time > stock.latestTime) {
      stock.latestTime = time;
    }
    // Old pairs stay in the heaps; a pair is dropped when it reaches the top and its price is no longer current.
    stock.highs.push([price, time]);
    stock.lows.push([price, time]);
  }

  latest(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : stock.prices.get(stock.latestTime);
  }

  high(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : PriceBoard.#currentTop(stock.highs, stock.prices);
  }

  low(symbol) {
    const stock = this.#bySymbol.get(symbol);
    return stock === undefined ? null : PriceBoard.#currentTop(stock.lows, stock.prices);
  }

  symbols() {
    return [...this.#bySymbol.keys()];
  }

  static #currentTop(heap, prices) {
    while (prices.get(heap.peek()[1]) !== heap.peek()[0]) {
      heap.pop();
    }
    return heap.peek()[0];
  }
}
