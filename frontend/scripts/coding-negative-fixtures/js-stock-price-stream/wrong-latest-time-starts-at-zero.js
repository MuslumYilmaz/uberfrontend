// Wrong: starts the greatest time at 0, so a symbol whose times are all negative has no latest price.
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
    let book = this.#books.get(symbol);
    if (book === undefined) {
      book = { prices: new Map(), newest: 0 };
      this.#books.set(symbol, book);
    }
    book.prices.set(time, price);
    if (time > book.newest) {
      book.newest = time;
    }
  }

  latest(symbol) {
    const book = this.#books.get(symbol);
    if (book === undefined) {
      return null;
    }
    const price = book.prices.get(book.newest);
    return price === undefined ? null : price;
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