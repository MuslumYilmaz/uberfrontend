// Wrong: rounds each time to 0.01 for its key, so 1.001 and 1.002 count as one time.
// Fails: accepts every finite time and keeps each one apart, negative and fractional times and times past 2^32 included
function validate(symbol, price, time) {
  if (typeof symbol !== 'string' || symbol === '') {
    throw new TypeError('symbol must be a non-empty string');
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw new TypeError('price must be a finite number of 0 or more');
  }
  if (typeof time !== 'number' || !Number.isFinite(time)) {
    throw new TypeError('time must be a finite number');
  }
}

export default class PriceBoard {
  #books = new Map();

  update(symbol, price, time) {
    validate(symbol, price, time);
    const key = Math.round(time * 100);
    let book = this.#books.get(symbol);
    if (book === undefined) {
      book = { prices: new Map(), newest: key };
      this.#books.set(symbol, book);
    }
    book.prices.set(key, price);
    if (key > book.newest) {
      book.newest = key;
    }
  }

  latest(symbol) {
    const book = this.#books.get(symbol);
    return book === undefined ? null : book.prices.get(book.newest);
  }

  high(symbol) {
    const book = this.#books.get(symbol);
    if (book === undefined) {
      return null;
    }
    let best = null;
    for (const price of book.prices.values()) {
      if (best === null || price > best) {
        best = price;
      }
    }
    return best;
  }

  low(symbol) {
    const book = this.#books.get(symbol);
    if (book === undefined) {
      return null;
    }
    let best = null;
    for (const price of book.prices.values()) {
      if (best === null || price < best) {
        best = price;
      }
    }
    return best;
  }

  symbols() {
    return [...this.#books.keys()];
  }
}