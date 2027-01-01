// Wrong: A second start with more rounds makes the run longer.
// Fails: a second start returns the same promise and does not change the rounds
function createLampLoop(steps, show) {
  let current = null;

  function end(run) {
    clearTimeout(run.timer);
    current = null;
  }

  function nextStep(run) {
    if (run.count === run.rounds * steps.length) {
      end(run);
      run.resolve('done');
      return;
    }
    const step = steps[run.count % steps.length];
    const round = Math.floor(run.count / steps.length) + 1;
    try {
      show(step.name, round);
    } catch (error) {
      end(run);
      run.reject(error);
      return;
    }
    if (current !== run) return;
    run.count += 1;
    run.planned += step.ms;
    run.timer = setTimeout(() => nextStep(run), run.planned - performance.now());
  }

  return {
    start(rounds) {
      if (current) {
        // Wrong: the running run must keep its number of rounds.
        if (rounds !== undefined && rounds > current.rounds) current.rounds = rounds;
        return current.promise;
      }
      const run = { rounds: rounds ?? Infinity, count: 0, planned: performance.now() };
      run.promise = new Promise((resolve, reject) => {
        run.resolve = resolve;
        run.reject = reject;
      });
      current = run;
      nextStep(run);
      return run.promise;
    },
    stop() {
      if (!current) return;
      const run = current;
      end(run);
      run.resolve('stopped');
    },
  };
}

export default createLampLoop;
