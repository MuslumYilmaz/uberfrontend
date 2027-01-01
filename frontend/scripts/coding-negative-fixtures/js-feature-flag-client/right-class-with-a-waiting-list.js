// Right: a class with a state, and a list of the calls that wait.
class Client {
  #options;
  #local = new Map();
  #answer = null;
  #notBefore = null;
  #job = null;

  constructor(options) {
    this.#options = options;
  }

  isOn(name, settings) {
    const otherwise = settings?.otherwise ?? false;
    return new Promise((resolve) => {
      if (this.#local.has(name)) {
        resolve(this.#local.get(name));
        return;
      }
      const isTooEarly = this.#notBefore !== null && this.#options.now() < this.#notBefore;
      if (this.#job === null && !isTooEarly) this.#start();
      if (this.#answer !== null || this.#job === null) resolve(this.#find(this.#answer, name, otherwise));
      else this.#job.waiting.push((answer) => resolve(this.#find(answer, name, otherwise)));
    });
  }

  setLocal(name, value) {
    this.#local.set(name, value);
  }

  clearLocal(name) {
    this.#local.delete(name);
  }

  forget() {
    this.#answer = null;
    this.#notBefore = null;
    this.#job = null;
  }

  #find(answer, name, otherwise) {
    const entry = Object.entries(answer ?? {}).find(([key]) => key === name);
    return entry === undefined ? otherwise : entry[1];
  }

  #start() {
    const job = { start: this.#options.now(), waiting: [] };
    this.#job = job;
    const end = (answer, pause) => {
      if (this.#job === job) {
        this.#job = null;
        this.#notBefore = job.start + pause;
        if (answer !== null) this.#answer = answer;
      }
      job.waiting.forEach((tell) => tell(answer));
    };
    this.#options.load().then(
      (answer) => end(answer, this.#options.maxAge),
      () => end(null, this.#options.retryAfter),
    );
  }
}

export default function createFlags(options) {
  return new Client(options);
}
