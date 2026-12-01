// Wrong: refuses only null and truthy non-functions as the log (the review found this variant), so 0, '' and
// false fall back to console.log instead of throwing a TypeError.
// Fails: sends lines to console.log without a log function, and refuses a log that is not a function
const checkName = (name) => {
  if (typeof name !== 'string' || name === '') throw new TypeError('Driver: a rider name must be a non-empty string');
};

const toMs = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Driver: seconds must be a finite number of 0 or more');
  return seconds * 1000;
};

export default class Driver {
  #log;
  #steps = [];
  #running = false;
  #riders = new Set();

  constructor(log) {
    if (log === null || (log && typeof log !== 'function')) throw new TypeError('Driver: log must be a function');
    this.#log = typeof log === 'function' ? log : (line) => console.log(line);
    this.#enqueue({ line: 'online' });
  }

  pick(name) {
    checkName(name);
    if (this.#riders.has(name)) throw new RangeError(`Driver: ${name} is already in the car`);
    this.#riders.add(name);
    return this.#enqueue({ line: `picked up ${name}` });
  }

  drop(name) {
    checkName(name);
    if (!this.#riders.has(name)) throw new RangeError(`Driver: ${name} is not in the car`);
    this.#riders.delete(name);
    return this.#enqueue({ line: `dropped off ${name}` });
  }

  drive(seconds) {
    return this.#enqueue({ wait: toMs(seconds) });
  }

  rest(seconds) {
    return this.#enqueue({ wait: toMs(seconds) });
  }

  #enqueue(step) {
    this.#steps.push(step);
    if (!this.#running) {
      this.#running = true;
      queueMicrotask(() => this.#next());
    }
    return this;
  }

  #next() {
    while (this.#steps.length > 0) {
      const step = this.#steps.shift();
      if (step.wait === undefined) {
        this.#log(step.line);
        continue;
      }
      setTimeout(() => this.#next(), step.wait);
      return;
    }
    this.#running = false;
  }
}