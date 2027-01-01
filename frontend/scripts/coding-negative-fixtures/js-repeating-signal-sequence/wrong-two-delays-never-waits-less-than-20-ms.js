// Wrong: Every timer waits at least 20 ms, so the delays add up when many short steps follow each other.
// Fails: late timers and a slow show together do not add up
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
    run.timer = setTimeout(() => nextStep(run), Math.max(20, run.planned - performance.now()));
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
      nextStep(run);
      return run.promise;
    },
    stop() {
      if (current) {
        const run = current;
        end(run);
        run.resolve('stopped');
      }
    },
  };
}

export default createLampLoop;
