// Wrong: searches from the target back to the source, so a tie between equally short paths is broken at the target's end.
// Fails: compares tied paths conversion by conversion from the source, not from the target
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
    // Searches from the target back to the source, so ties are broken at the target's end.
    const factor = new Map([[to, 1]]);
    const queue = [to];
    for (let head = 0; head < queue.length; head++) {
      const currency = queue[head];
      for (const [next, rate] of this.#neighbours.get(currency)) {
        if (factor.has(next)) {
          continue;
        }
        factor.set(next, factor.get(currency) * rate);
        if (next === from) {
          return amount / factor.get(next);
        }
        queue.push(next);
      }
    }
    return null;
  }
}
