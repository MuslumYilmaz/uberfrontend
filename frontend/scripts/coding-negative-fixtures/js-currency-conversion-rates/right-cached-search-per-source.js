// Right: one full breadth-first search per source currency, cached (approach 2).
export default class RateGraph {
  #neighbours = new Map();
  #factorsBySource = new Map();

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
    let factors = this.#factorsBySource.get(from);
    if (factors === undefined) {
      factors = this.#searchFrom(from);
      this.#factorsBySource.set(from, factors);
    }
    const factor = factors.get(to);
    return factor === undefined ? null : amount * factor;
  }

  #searchFrom(source) {
    const factors = new Map([[source, 1]]);
    const queue = [source];
    for (let head = 0; head < queue.length; head++) {
      const currency = queue[head];
      for (const [next, rate] of this.#neighbours.get(currency) ?? []) {
        if (!factors.has(next)) {
          factors.set(next, factors.get(currency) * rate);
          queue.push(next);
        }
      }
    }
    return factors;
  }
}
