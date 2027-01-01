// Right: a class without async functions: each group knows how often it was tried, and keeps the callers of flush
class WaveRadio {
  #options;
  #groups = [];
  #timer = null;
  #closed = false;

  constructor(options) {
    this.#options = options;
  }

  add(entry) {
    if (this.#closed) return false;
    let last = this.#groups.at(-1);
    if (!last?.open) {
      last = { entries: [], open: true, tries: 0, callers: [] };
      this.#groups.push(last);
      this.#timer = setTimeout(() => this.#shut(), this.#options.wait);
    }
    last.entries.push(entry);
    if (last.entries.length >= this.#options.size) this.#shut();
    return true;
  }

  flush() {
    this.#shut();
    const last = this.#groups.at(-1);
    return last ? new Promise((resolve) => last.callers.push(resolve)) : Promise.resolve();
  }

  close() {
    this.#closed = true;
    return this.flush();
  }

  #shut() {
    clearTimeout(this.#timer);
    const last = this.#groups.at(-1);
    if (!last?.open) return;
    last.open = false;
    if (this.#groups.length === 1) this.#sendFirst();
  }

  #sendFirst() {
    const [first] = this.#groups;
    if (!first || first.open) return;
    first.tries += 1;
    const finish = () => {
      this.#groups.shift();
      first.callers.forEach((resolve) => resolve());
      this.#sendFirst();
    };
    this.#options.send([...first.entries]).then(finish, (error) => {
      if (first.tries === 1) return this.#sendFirst();
      this.#options.onLost([...first.entries], error);
      finish();
    });
  }
}

const createWaveRadio = (options) => new WaveRadio(options);

export default createWaveRadio;
