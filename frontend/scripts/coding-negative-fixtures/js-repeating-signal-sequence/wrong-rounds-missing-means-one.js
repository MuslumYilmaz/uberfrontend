// Wrong: Without rounds, the loop ends after one round.
// Fails: each step lasts for its own time, and after the last one comes the first
// Fails: a step can last for a whole day
// Fails: show gets the name and the number of the round, and nothing else
// Fails: a list can have one step only
// Fails: the same step object can be in the list more than once
// Fails: without rounds, the loop goes on and on
// Fails: a second start during a run begins no second loop
// Fails: a second start returns the same promise and does not change the rounds
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: after stop, no more steps are shown
// Fails: start in the line after stop begins with the first step again
// Fails: after an error, start begins a new run, also in the next line
// Fails: a new run can begin in the catch of the promise
// Fails: every run has a plan of its own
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
    start(rounds = 1) {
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
