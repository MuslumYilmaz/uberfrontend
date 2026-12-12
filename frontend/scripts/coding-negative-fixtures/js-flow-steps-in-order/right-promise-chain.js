// Right: chains one promise per step with reduce, so resolve is next and the chain keeps the order.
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
    if (typeof callback !== 'function') {
      throw new TypeError('execute expects a callback function');
    }
    // This run uses the steps added so far; steps added later only join later runs.
    const steps = [...this.#steps];
    steps
      .reduce((previous, fn) => previous.then((value) => new Promise((resolve) => fn(resolve, value))), Promise.resolve(undefined))
      .then(callback);
  }
}
