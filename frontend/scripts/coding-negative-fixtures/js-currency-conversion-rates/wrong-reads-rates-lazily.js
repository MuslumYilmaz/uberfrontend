// Wrong: keeps a reference to the input and builds the graph on the first conversion, so changes made after the constructor leak in.
// Fails: answers from the rates as they were when it was built
export default class RateGraph {
  #rates;
  #neighbours = null;

  constructor(rates) {
    this.#rates = rates;
  }

  #graph() {
    if (this.#neighbours === null) {
      this.#neighbours = new Map();
      const link = (from, to, rate) => {
        if (!this.#neighbours.has(from)) {
          this.#neighbours.set(from, []);
        }
        this.#neighbours.get(from).push([to, rate]);
      };
      for (const [from, to, rate] of this.#rates) {
        link(from, to, rate);
        link(to, from, 1 / rate);
      }
    }
    return this.#neighbours;
  }

  convert(amount, from, to) {
    if (from === to) {
      return amount;
    }
    const neighbours = this.#graph();
    if (!neighbours.has(from) || !neighbours.has(to)) {
      return null;
    }
    const factor = new Map([[from, 1]]);
    const queue = [from];
    for (let head = 0; head < queue.length; head++) {
      const currency = queue[head];
      for (const [next, rate] of neighbours.get(currency)) {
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
