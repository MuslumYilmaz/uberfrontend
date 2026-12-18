// Wrong: step does not return the flow, so chained calls break.
// Fails: runs the steps in order and hands each one the value passed to next
// Fails: hands on 0, an empty string, null and false unchanged
// Fails: starts a step only after the previous step calls next, however long that takes
// Fails: returns the flow from step so that calls can be chained
// Fails: starts every run from undefined, even after an earlier run of the same flow ended with a value
// Fails: ignores every call to next after the first one from the same step
// Fails: treats one function added at several positions as several steps
// Fails: keeps two runs of one flow apart, even while both are in flight
// Fails: runs the steps the flow had when execute was called
// Fails: stops at a step that never calls next
// Fails: throws a TypeError for a step or a callback that is not a function, and keeps nothing
export default class Flow {
  #steps = [];

  step(fn) {
    if (typeof fn !== 'function') {
      throw new TypeError('step expects a function');
    }
    this.#steps.push(fn);
  }

  execute(callback) {
    if (typeof callback !== 'function') {
      throw new TypeError('execute expects a callback function');
    }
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
