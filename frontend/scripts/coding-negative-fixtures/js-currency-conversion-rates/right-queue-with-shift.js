// Right: a breadth-first search that takes currencies off the queue with shift().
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
    if (from === to) {
      return amount;
    }
    if (!this.#neighbours.has(from) || !this.#neighbours.has(to)) {
      return null;
    }
    const factor = new Map([[from, 1]]);
    const queue = [from];
    while (queue.length > 0) {
      const currency = queue.shift();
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
