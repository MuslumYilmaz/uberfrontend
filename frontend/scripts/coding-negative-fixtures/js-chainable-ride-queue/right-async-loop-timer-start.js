// Right: plain properties, a run started with setTimeout(fn, 0) instead of a microtask, and an async loop that awaits
// each step, so a wait is an await on a timer.
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertName(name) {
  if (typeof name !== 'string' || name === '') throw new TypeError('Expected a non-empty rider name');
}

function assertSeconds(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds) || seconds < 0 || seconds === Infinity) {
    throw new RangeError('Expected a finite number of seconds, 0 or more');
  }
}

export default class Driver {
  constructor(log) {
    if (log !== undefined && typeof log !== 'function') throw new TypeError('Expected a log function');
    this.write = log === undefined ? (line) => console.log(line) : log;
    this.tasks = [];
    this.busy = false;
    this.car = [];
    this.schedule(() => this.write('online'));
  }

  schedule(task) {
    this.tasks.push(task);
    if (!this.busy) {
      this.busy = true;
      setTimeout(() => this.drain(), 0);
    }
    return this;
  }

  async drain() {
    while (this.tasks.length > 0) {
      const task = this.tasks.shift();
      await task();
    }
    this.busy = false;
  }

  pick(name) {
    assertName(name);
    if (this.car.includes(name)) throw new RangeError(`${name} is already in the car`);
    this.car.push(name);
    return this.schedule(() => this.write(`picked up ${name}`));
  }

  drop(name) {
    assertName(name);
    const seat = this.car.indexOf(name);
    if (seat === -1) throw new RangeError(`${name} is not in the car`);
    this.car.splice(seat, 1);
    return this.schedule(() => this.write(`dropped off ${name}`));
  }

  drive(seconds) {
    assertSeconds(seconds);
    return this.schedule(() => sleep(seconds * 1000));
  }

  rest(seconds) {
    assertSeconds(seconds);
    return this.schedule(() => sleep(seconds * 1000));
  }
}
