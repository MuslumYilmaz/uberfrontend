// Wrong: The same list and the same show give back the lamp from before.
// Fails: two loops can have the same list or the same show
const lamps = new WeakMap();

function createLampLoop(steps, show) {
  const known = lamps.get(steps) ?? new WeakMap();
  lamps.set(steps, known);
  if (known.has(show)) return known.get(show);
  let current = null;
  const end = (way, value) => {
    const run = current;
    clearTimeout(run.timer);
    current = null;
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
    if (current !== run) return;
    run.count += 1;
    run.planned += ms;
    run.timer = setTimeout(next, run.planned - Date.now(), run);
  };
  const lamp = {
    start(rounds = Infinity) {
      if (current) return current.promise;
      const run = { rounds, count: 0, planned: Date.now() };
      run.promise = new Promise((resolve, reject) => Object.assign(run, { resolve, reject }));
      current = run;
      next(run);
      return run.promise;
    },
    stop() {
      if (current) end('resolve', 'stopped');
    },
  };
  known.set(show, lamp);
  return lamp;
}

export default createLampLoop;
