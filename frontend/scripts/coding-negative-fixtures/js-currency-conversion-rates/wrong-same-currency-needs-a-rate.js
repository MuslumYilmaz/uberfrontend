// Wrong: checks that both currencies are known before the same-currency case, so an unknown currency returns null even to itself.
// Fails: returns the amount unchanged from a currency to itself, known or not
export default class RateGraph {
  #neighbours = new Map();

  constructor(rates) {
    for (const [from, to, rate] of rates) {
      this.#link(from, to, rate);
      this.#link(to, from, 1 / rate);
    }
  }

  #link(from, to, rate) {
    let list = this.#neighbours.get(from);
    if (list === undefined) {
      list = [];
      this.#neighbours.set(from, list);
    }
    list.push([to, rate]);
  }

  convert(amount, from, to) {
    if (!this.#neighbours.has(from) || !this.#neighbours.has(to)) {
      return null;
    }
    if (from === to) {
      return amount;
    }
    const factor = new Map([[from, 1]]);
    const queue = [from];
    for (let head = 0; head < queue.length; head++) {
      const currency = queue[head];
      for (const [next, rate] of this.#neighbours.get(currency)) {
        if (factor.has(next)) {
          continue;
        }
        factor.set(next, factor.get(currency) * rate);
        if (next === to) {
          return amount * factor.get(next);
        }
        queue.push(next);
      }
    }
    return null;
  }
}
