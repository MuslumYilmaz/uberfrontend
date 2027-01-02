// Wrong: From the second run on, the first step is shown after start has returned.
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: start in the line after stop begins with the first step again
// Fails: after an error, start begins a new run, also in the next line
function createLampLoop(steps, show) {
  let current = null;
  let last = null;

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
    start(rounds = Infinity) {
      if (current) return current.promise;
      const run = { rounds, count: 0, planned: performance.now() };
      run.promise = new Promise((resolve, reject) => {
        run.resolve = resolve;
        run.reject = reject;
      });
      current = run;
      const begin = () => {
        if (current === run) nextStep(run);
      };
      const previous = last;
      last = run.promise;
      // Wrong: waits for the old run to settle before the new one begins.
      if (previous) previous.then(begin, begin);
      else begin();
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
