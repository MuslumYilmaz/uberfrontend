// Wrong: never checks the callback, so a bad callback starts the run and only fails after the last step.
// Fails: throws a TypeError for a step or a callback that is not a function, and keeps nothing
export default class Flow {
  #steps = [];

  step(fn) {
    if (typeof fn !== 'function') {
      throw new TypeError('step expects a function');
    }
    this.#steps.push(fn);
    return this;
  }

  execute(callback) {
    // This run uses the steps added so far; steps added later only join later runs.
    const steps = [...this.#steps];
    const run = async () => {
      let value;
      for (const fn of steps) {
        value = await new Promise((resolve) => fn(resolve, value));
      }
      callback(value);
    };
    run();
  }
}
