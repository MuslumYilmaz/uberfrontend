// Wrong: start returns the old promise until the old run has seen the stop.
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: after a stop in the first step, start works in the next line
function sleep(ms, signal) {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve();
    const wake = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', wake);
      resolve();
    };
    const timer = setTimeout(wake, ms);
    signal.addEventListener('abort', wake);
  });
}

function createLampLoop(steps, show) {
  let running = null;
  let promise;

  async function play(controller, rounds) {
    const { signal } = controller;
    try {
      let planned = Date.now();
      for (let round = 1; round <= rounds; round += 1) {
        for (const { name, ms } of steps) {
          show(name, round);
          planned += ms;
          await sleep(planned - Date.now(), signal);
          if (signal.aborted) return 'stopped';
        }
      }
      return 'done';
    } finally {
      if (running === controller) running = null;
    }
  }

  return {
    start(rounds = Infinity) {
      if (!running) {
        running = new AbortController();
        promise = play(running, rounds);
      }
      return promise;
    },
    stop() {
      if (running) running.abort();
    },
  };
}

export default createLampLoop;
