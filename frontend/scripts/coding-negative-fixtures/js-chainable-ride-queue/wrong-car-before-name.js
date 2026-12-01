// Wrong: drop looks at the car before the name, so drop('') or drop(null) throws a RangeError instead of a
// TypeError.
// Fails: throws a TypeError for a rider name that is not a non-empty string, and queues nothing
const checkName = (name) => {
  if (typeof name !== 'string' || name === '') throw new TypeError('Driver: a rider name must be a non-empty string');
};

const toMs = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Driver: seconds must be a finite number of 0 or more');
  return seconds * 1000;
};

export default class Driver {
  #log;
  // Steps waiting to run, first in, first out: { line } logs a line, { wait } waits that many milliseconds.
  #steps = [];
  // True from the moment a run is scheduled until the queue has run out.
  #running = false;
  // Who is in the car once every call made so far has run.
  #riders = new Set();

  constructor(log) {
    if (log !== undefined && typeof log !== 'function') throw new TypeError('Driver: log must be a function');
    this.#log = log ?? ((line) => console.log(line));
    this.#enqueue({ line: 'online' });
  }

  pick(name) {
    checkName(name);
    if (this.#riders.has(name)) throw new RangeError(`Driver: ${name} is already in the car`);
    this.#riders.add(name);
    return this.#enqueue({ line: `picked up ${name}` });
  }

  drop(name) {
    if (!this.#riders.has(name)) throw new RangeError(`Driver: ${name} is not in the car`);
    checkName(name);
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
      // Start once the code making the calls has finished, so a whole chain is queued before anything runs.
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
