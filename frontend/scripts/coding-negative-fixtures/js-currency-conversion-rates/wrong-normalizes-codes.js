// Wrong: trims and upper-cases every code, so usd and USD become one currency.
// Fails: compares currency codes exactly, case and spaces included
const code = (value) => String(value).trim().toUpperCase();

export default class RateGraph {
  #neighbours = new Map();

  constructor(rates) {
    for (const [from, to, rate] of rates) {
      this.#link(code(from), code(to), rate);
      this.#link(code(to), code(from), 1 / rate);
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

  convert(amount, rawFrom, rawTo) {
    const from = code(rawFrom);
    const to = code(rawTo);
    if (from === to) {
      return amount;
    }
    if (!this.#neighbours.has(from) || !this.#neighbours.has(to)) {
      return null;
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
