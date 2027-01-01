// Wrong: The run is kept under the show function, so a second lamp with the same function finds the run of the first one.
// Fails: two loops can have the same list or the same show
const runs = new WeakMap();

function createLampLoop(steps, show) {
  const end = (way, value) => {
    const run = runs.get(show);
    clearTimeout(run.timer);
    runs.delete(show);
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
    if (runs.get(show) !== run) return;
    run.count += 1;
    run.planned += ms;
    run.timer = setTimeout(next, run.planned - Date.now(), run);
  };
  return {
    start(rounds = Infinity) {
      if (runs.has(show)) return runs.get(show).promise;
      const run = { rounds, count: 0, planned: Date.now() };
      run.promise = new Promise((resolve, reject) => Object.assign(run, { resolve, reject }));
      runs.set(show, run);
      next(run);
      return run.promise;
    },
    stop() {
      if (runs.has(show)) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
