// Wrong: checks the car when the step runs and logs a refusal there, so the call that made the mistake never throws.
// Fails: keeps every driver separate
// Fails: throws a RangeError from drop, and queues nothing, when the rider is not in the car
// Fails: throws a RangeError from pick, and queues nothing, when the rider is already in the car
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
    return this.#enqueue({ pick: name });
  }

  drop(name) {
    checkName(name);
    return this.#enqueue({ drop: name });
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
      if (step.pick !== undefined) {
        if (this.#riders.has(step.pick)) {
          this.#log(`cannot pick up ${step.pick}`);
        } else {
          this.#riders.add(step.pick);
          this.#log(`picked up ${step.pick}`);
        }
        continue;
      }
      if (step.drop !== undefined) {
        if (this.#riders.delete(step.drop)) this.#log(`dropped off ${step.drop}`);
        else this.#log(`cannot drop off ${step.drop}`);
        continue;
      }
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
