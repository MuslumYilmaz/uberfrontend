// Wrong: The code takes 10 ms away from each wait, because timers are late.
// Fails: each step lasts for its own time, and after the last one comes the first
// Fails: a step can last for a whole day
// Fails: a list can have one step only
// Fails: the same step object can be in the list more than once
// Fails: without rounds, the loop goes on and on
// Fails: the promise resolves with done when the last step of the last round is over
// Fails: after the last round, nothing more is shown and no timer waits
// Fails: a second start during a run begins no second loop
// Fails: a second start returns the same promise and does not change the rounds
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: a new run can begin as soon as the promise has resolved
// Fails: after stop, no more steps are shown
// Fails: stop does nothing when nothing runs
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
// Fails: ends the run, and the promise rejects with this error
// Fails: after an error, start begins a new run, also in the next line
// Fails: a new run can begin in the catch of the promise
// Fails: two loops can run at the same time
// Fails: when one loop stops, the other one goes on
// Fails: two loops can have the same list or the same show
// Fails: the time that show needs does not add up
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
          await sleep(planned - Date.now() - 10, signal);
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
