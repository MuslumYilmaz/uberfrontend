// Wrong: start writes its state after the first step, and so it overwrites the stop.
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
// Fails: after an error, start begins a new run, also in the next line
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
        const controller = new AbortController();
        promise = play(controller, rounds);
        running = controller;
      }
      return promise;
    },
    stop() {
      running?.abort();
      running = null;
    },
  };
}

export default createLampLoop;
