// Wrong: searches depth first and returns the first path it finds, which is not always the one with the fewest conversions.
// Fails: takes the path with the fewest conversions, even when a longer one gives more
// Fails: uses the rate listed first when two rates join the same pair
export default class RateGraph {
  #neighbours = new Map();

  constructor(rates) {
    for (const [from, to, rate] of rates) {
      this.#link(from, to, rate);
      this.#link(to, from, 1 / rate);
    }
  }

  #link(from, to, rate) {
    if (!this.#neighbours.has(from)) {
      this.#neighbours.set(from, []);
    }
    this.#neighbours.get(from).push([to, rate]);
  }

  convert(amount, from, to) {
    if (from === to) {
      return amount;
    }
    const seen = new Set([from]);
    const stack = [[from, 1]];
    while (stack.length > 0) {
      const [currency, factor] = stack.pop();
      if (currency === to) {
        return amount * factor;
      }
      const next = this.#neighbours.get(currency) ?? [];
      for (let i = next.length - 1; i >= 0; i--) {
        const [neighbour, rate] = next[i];
        if (!seen.has(neighbour)) {
          seen.add(neighbour);
          stack.push([neighbour, factor * rate]);
        }
      }
    }
    return null;
  }
}
