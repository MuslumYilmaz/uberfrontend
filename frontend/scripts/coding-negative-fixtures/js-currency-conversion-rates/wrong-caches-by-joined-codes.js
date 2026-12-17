// Wrong: caches each answer under from + to, so AB to C and A to BC share one key.
// Fails: compares currency codes exactly, case and spaces included
export default class RateGraph {
  #neighbours = new Map();
  #answers = new Map();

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
    if (from === to) {
      return amount;
    }
    const key = from + to;
    if (!this.#answers.has(key)) {
      this.#answers.set(key, this.#search(from, to));
    }
    const found = this.#answers.get(key);
    return found === null ? null : amount * found;
  }

  #search(from, to) {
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
          return factor.get(next);
        }
        queue.push(next);
      }
    }
    return null;
  }
}
