// Wrong: The run is kept under the list, so a second lamp with the same list finds the run of the first one.
// Fails: two loops can have the same list or the same show
const runs = new WeakMap();

function createLampLoop(steps, show) {
  const end = (way, value) => {
    const run = runs.get(steps);
    clearTimeout(run.timer);
    runs.delete(steps);
    run[way](value);
  };
  const next = (run) => {
    if (run.count === run.rounds * steps.length) return end('resolve', 'done');
    const { name, ms } = steps[run.count % steps.length];
    try {
      show(name, Math.floor(run.count / steps.length) + 1);
    } catch (error) {
      return end('reject', error);
    }
    if (runs.get(steps) !== run) return;
    run.count += 1;
    run.planned += ms;
    run.timer = setTimeout(next, run.planned - Date.now(), run);
  };
  return {
    start(rounds = Infinity) {
      if (runs.has(steps)) return runs.get(steps).promise;
      const run = { rounds, count: 0, planned: Date.now() };
      run.promise = new Promise((resolve, reject) => Object.assign(run, { resolve, reject }));
      runs.set(steps, run);
      next(run);
      return run.promise;
    },
    stop() {
      if (runs.has(steps)) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
