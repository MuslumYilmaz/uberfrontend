// Wrong: A second start ends the run and begins a new one.
// Fails: a second start during a run begins no second loop
// Fails: a second start returns the same promise and does not change the rounds
// Fails: two loops can run at the same time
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
      if (running) running.abort();
      running = new AbortController();
      promise = play(running, rounds);
      return promise;
    },
    stop() {
      if (running) running.abort();
      running = null;
    },
  };
}

export default createLampLoop;
