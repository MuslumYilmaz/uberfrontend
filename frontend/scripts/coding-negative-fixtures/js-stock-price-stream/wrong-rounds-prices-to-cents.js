// Wrong: stores prices rounded to cents, so 0.125 comes back as 0.13.
// Fails: tracks the highest and lowest price across every time, late updates included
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
      book = { prices: new Map(), newest: time };
      this.#books.set(symbol, book);
    }
    book.prices.set(time, Math.round(price * 100) / 100);
    if (time > book.newest) {
      book.newest = time;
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