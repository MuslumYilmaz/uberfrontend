// Wrong: In the last step of the last round, a stop counts as done.
// Fails: the promise resolves with stopped at once, and not at the end of the step
// Fails: show can call stop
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
      const begin = planned;
      const total = steps.reduce((sum, { ms }) => sum + ms, 0);
      for (let round = 1; round <= rounds; round += 1) {
        for (const { name, ms } of steps) {
          show(name, round);
          planned += ms;
          await sleep(planned - Date.now(), signal);
          if (signal.aborted) return round === rounds && planned - begin === rounds * total ? 'done' : 'stopped';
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
      running = null;
    },
  };
}

export default createLampLoop;
