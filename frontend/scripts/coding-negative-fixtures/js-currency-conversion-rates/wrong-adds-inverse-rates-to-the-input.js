// Wrong: pushes the inverse of every rate onto the caller's list, which changes the input and moves each inverse after every forward rate.
// Fails: uses the rate listed first when two rates join the same pair
// Fails: does not change the rates it was given
export default class RateGraph {
  #neighbours = new Map();

  constructor(rates) {
    // Adds the inverse of every rate to the list, then reads the whole list one way.
    const count = rates.length;
    for (let i = 0; i < count; i++) {
      const [from, to, rate] = rates[i];
      rates.push([to, from, 1 / rate]);
    }
    for (const [from, to, rate] of rates) {
      if (!this.#neighbours.has(from)) {
        this.#neighbours.set(from, []);
      }
      this.#neighbours.get(from).push([to, rate]);
    }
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
