// Right: an entry stays in one list until its group has arrived, and only its state changes.
class Messenger {
  constructor(options) {
    Object.assign(this, options);
    this.entries = new Set();
    this.quiet = new Map();
  }

  get remembered() {
    return this.quiet.size;
  }

  get waiting() {
    return [...this.entries].filter((entry) => !entry.onItsWay);
  }

  join(key, warning) {
    this.entries.add({ warning, heldBack: this.quiet.get(key)?.repeats.length ?? 0, since: this.now(), onItsWay: false });
    this.quiet.set(key, { since: this.now(), repeats: [] });
  }

  key(warning) {
    return this.sameFields.map((field) => `${typeof warning[field]} ${encodeURIComponent(warning[field])}`).join('&');
  }

  report(warning) {
    const key = this.key(warning);
    const record = this.quiet.get(key);
    if (record !== undefined && this.now() < record.since + this.quietFor) {
      record.repeats.push(warning);
      return;
    }
    this.join(key, warning);
    this.check();
  }

  reportUrgent(warning) {
    this.join(this.key(warning), warning);
    this.flush();
  }

  tick() {
    const over = [...this.quiet].filter(([, { since }]) => this.now() >= since + this.quietFor);
    for (const [key, { repeats }] of over.reverse()) {
      if (repeats.length === 0) this.quiet.delete(key);
      else this.join(key, repeats[repeats.length - 1]);
    }
    this.check();
  }

  check() {
    const { waiting } = this;
    if (waiting.length >= this.groupSize || waiting.some(({ since }) => this.now() - since >= this.maxWait)) this.flush();
  }

  async flush() {
    const group = this.waiting;
    if (group.length === 0) return false;
    group.forEach((entry) => { entry.onItsWay = true; });
    try {
      await this.send(group.map(({ warning, heldBack }) => ({ warning, heldBack })));
      group.forEach((entry) => this.entries.delete(entry));
      return true;
    } catch {
      group.forEach((entry) => { entry.onItsWay = false; });
      return false;
    }
  }
}

export default (options) => new Messenger(options);
