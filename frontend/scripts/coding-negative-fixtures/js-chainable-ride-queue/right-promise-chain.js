// Right: no queue array and no flag. Each call appends its work to one promise chain, so a step starts when the one
// before it settles; a wait is a promise that a timer resolves, and a call made after the chain has finished runs in
// the next microtask.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default class Driver {
  #log;
  #chain;
  #riders = new Set();

  constructor(log) {
    if (log === undefined) this.#log = (line) => console.log(line);
    else if (typeof log === 'function') this.#log = log;
    else throw new TypeError('log must be a function');
    this.#chain = Promise.resolve().then(() => this.#log('online'));
  }

  #then(work) {
    this.#chain = this.#chain.then(work);
    return this;
  }

  #name(name) {
    if (typeof name !== 'string' || name.length === 0) throw new TypeError('name must be a non-empty string');
  }

  #ms(seconds) {
    if (typeof seconds !== 'number' || !(seconds >= 0) || seconds === Infinity) {
      throw new RangeError('seconds must be a finite number, 0 or more');
    }
    return seconds * 1000;
  }

  pick(name) {
    this.#name(name);
    if (this.#riders.has(name)) throw new RangeError(`${name} is already in the car`);
    this.#riders.add(name);
    return this.#then(() => this.#log(`picked up ${name}`));
  }

  drop(name) {
    this.#name(name);
    if (!this.#riders.has(name)) throw new RangeError(`${name} is not in the car`);
    this.#riders.delete(name);
    return this.#then(() => this.#log(`dropped off ${name}`));
  }

  drive(seconds) {
    const ms = this.#ms(seconds);
    return this.#then(() => sleep(ms));
  }

  rest(seconds) {
    const ms = this.#ms(seconds);
    return this.#then(() => sleep(ms));
  }
}
