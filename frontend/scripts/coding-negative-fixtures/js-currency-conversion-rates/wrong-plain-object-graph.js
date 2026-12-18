// Wrong: keeps the graph in a plain object, where constructor and __proto__ are already taken.
// Fails: treats any string as a currency code, such as constructor or __proto__
export default class RateGraph {
  #neighbours = {};

  constructor(rates) {
    for (const [from, to, rate] of rates) {
      this.#link(from, to, rate);
      this.#link(to, from, 1 / rate);
    }
  }

  #link(from, to, rate) {
    if (!this.#neighbours[from]) {
      this.#neighbours[from] = [];
    }
    this.#neighbours[from].push([to, rate]);
  }

  convert(amount, from, to) {
    if (from === to) {
      return amount;
    }
    if (!this.#neighbours[from] || !this.#neighbours[to]) {
      return null;
    }
    const factor = { [from]: 1 };
    const queue = [from];
    for (let head = 0; head < queue.length; head++) {
      const currency = queue[head];
      for (const [next, rate] of this.#neighbours[currency]) {
        if (next in factor) {
          continue;
        }
        factor[next] = factor[currency] * rate;
        if (next === to) {
          return amount * factor[next];
        }
        queue.push(next);
      }
    }
    return null;
  }
}
