// Wrong: tick stops at the first running quiet time, but a report leaves its record at the old place in the Map.
// Fails: finds a quiet time that is over, also when another one has just started
class Messenger {
  #options;
  // key -> { startedAt, heldBack, last }. The quiet time that started first is always at the front.
  #quiet = new Map();
  #waiting = [];
  #nextNumber = 0;

  constructor(options) {
    this.#options = options;
  }

  get remembered() {
    return this.#quiet.size;
  }

  report(warning) {
    const key = this.#keyOf(warning);
    const known = this.#quiet.get(key);
    if (known && !this.#isOver(known)) {
      known.heldBack += 1;
      known.last = warning;
      return;
    }
    this.#letThrough(key, warning);
    this.#sendIfDue();
  }

  reportUrgent(warning) {
    const key = this.#keyOf(warning);
    const known = this.#quiet.get(key);
    this.#quiet.delete(key);
    if (known) this.#quiet.set(key, known);
    this.#letThrough(key, warning);
    this.flush();
  }

  tick() {
    for (const [key, known] of this.#quiet) {
      if (!this.#isOver(known)) break; // All quiet times behind this one started later.
      if (known.heldBack > 0) {
        this.#quiet.delete(key);
        this.#quiet.set(key, known);
        this.#letThrough(key, known.last);
      }
      else this.#quiet.delete(key);
    }
    this.#sendIfDue();
  }

  flush() {
    if (this.#waiting.length === 0) return;
    const group = this.#waiting;
    this.#waiting = [];
    this.#options.send(group.map(({ entry }) => entry)).catch(() => {
      this.#waiting = [...group, ...this.#waiting].sort((a, b) => a.number - b.number);
    });
  }

  #keyOf(warning) {
    return JSON.stringify(warning, this.#options.sameFields);
  }

  #isOver({ startedAt }) {
    return this.#options.now() - startedAt >= this.#options.quietFor;
  }

  #letThrough(key, warning) {
    const time = this.#options.now();
    const heldBack = this.#quiet.get(key)?.heldBack ?? 0;
    this.#quiet.set(key, { startedAt: time, heldBack: 0, last: warning });
    this.#waiting.push({ number: this.#nextNumber, joinedAt: time, entry: { warning, heldBack } });
    this.#nextNumber += 1;
  }

  #sendIfDue() {
    const { groupSize, maxWait, now } = this.#options;
    const [first] = this.#waiting;
    if (first && (this.#waiting.length >= groupSize || now() - first.joinedAt >= maxWait)) this.flush();
  }
}

function createMessenger(options) {
  return new Messenger(options);
}

export default createMessenger;
