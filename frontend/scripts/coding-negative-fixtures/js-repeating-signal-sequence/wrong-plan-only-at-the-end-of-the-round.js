// Wrong: Only the last step of a round takes the delay back.
// Fails: late timers do not add up
// Fails: the time that show needs does not add up
// Fails: late timers and a slow show together do not add up
// Fails: after 1,000 steps, the loop is still on its plan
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
          await sleep(steps[steps.length - 1].ms === ms && steps[0].name !== name ? planned - Date.now() : ms, signal);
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
      running = null;
    },
  };
}

export default createLampLoop;
