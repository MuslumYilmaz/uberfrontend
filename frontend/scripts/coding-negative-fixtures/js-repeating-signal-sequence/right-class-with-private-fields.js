// Right: a class with private fields; each run has a number, and an old number does nothing.
class LampLoop {
  #steps;
  #show;
  #run = 0;
  #timer;
  #promise = null;
  #resolve;
  #reject;

  constructor(steps, show) {
    this.#steps = steps;
    this.#show = show;
  }

  start(rounds = Infinity) {
    if (this.#promise) return this.#promise;
    const promise = new Promise((resolve, reject) => {
      this.#resolve = resolve;
      this.#reject = reject;
    });
    this.#promise = promise;
    this.#run += 1;
    this.#step(this.#run, 0, performance.now(), rounds);
    return promise;
  }

  stop() {
    if (this.#promise) this.#end(() => this.#resolve('stopped'));
  }

  #end(tell) {
    clearTimeout(this.#timer);
    this.#promise = null;
    this.#run += 1;
    tell();
  }

  #step(run, count, planned, rounds) {
    if (run !== this.#run) return;
    const place = count % this.#steps.length;
    const round = (count - place) / this.#steps.length + 1;
    if (round > rounds) {
      this.#end(() => this.#resolve('done'));
      return;
    }
    const { name, ms } = this.#steps[place];
    try {
      this.#show(name, round);
    } catch (error) {
      this.#end(() => this.#reject(error));
      return;
    }
    if (run !== this.#run) return;
    const next = planned + ms;
    this.#timer = setTimeout(() => this.#step(run, count + 1, next, rounds), next - performance.now());
  }
}

export default function createLampLoop(steps, show) {
  return new LampLoop(steps, show);
}
