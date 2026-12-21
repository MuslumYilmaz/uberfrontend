// Wrong: searches level by level and orders each new level by the index of the rate that reached it, so a tie of three conversions can be broken at a later conversion instead of the first.
// Fails: compares tied paths of three conversions at the first conversion where they differ
export default class RateGraph {
  #neighbours = new Map();

  constructor(rates) {
    rates.forEach(([from, to, rate], index) => {
      this.#link(from, to, rate, index);
      this.#link(to, from, 1 / rate, index);
    });
  }

  #link(from, to, rate, index) {
    let list = this.#neighbours.get(from);
    if (list === undefined) {
      list = [];
      this.#neighbours.set(from, list);
    }
    list.push([to, rate, index]);
  }

  convert(amount, from, to) {
    if (from === to) {
      return amount;
    }
    if (!this.#neighbours.has(from) || !this.#neighbours.has(to)) {
      return null;
    }
    const factor = new Map([[from, 1]]);
    let level = [from];
    while (level.length > 0) {
      const found = [];
      for (const currency of level) {
        for (const [next, rate, index] of this.#neighbours.get(currency)) {
          if (factor.has(next)) {
            continue;
          }
          factor.set(next, factor.get(currency) * rate);
          if (next === to) {
            return amount * factor.get(next);
          }
          found.push([index, next]);
        }
      }
      found.sort((a, b) => a[0] - b[0]);
      level = found.map(([, currency]) => currency);
    }
    return null;
  }
}
