// Wrong: sets a timer for every step at the call, from a running total of the waits so far. One chain built at once
// comes out right, but a call made during a wait, or after the queue has run out, runs at the wrong moment.
// Fails: a call made while the driver waits runs after the wait and the calls queued before it
// Fails: a call made after the queue has run out starts it again, once the current code has finished
const checkName = (name) => {
  if (typeof name !== 'string' || name === '') throw new TypeError('Driver: a rider name must be a non-empty string');
};

const toMs = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Driver: seconds must be a finite number of 0 or more');
  return seconds * 1000;
};

export default class Driver {
  #log;
  // The total of every wait queued so far, in milliseconds.
  #delay = 0;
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
    if (step.wait !== undefined) this.#delay += step.wait;
    else setTimeout(() => this.#log(step.line), this.#delay);
    return this;
  }
}
