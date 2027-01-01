// Wrong: stop sets a flag, and the loop reads it at the end of the step. A quick start sets it back.
// Fails: the promise resolves with stopped at once, and not at the end of the step
// Fails: after stop, no timer waits
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
// Fails: when one loop stops, the other one goes on
// Fails: every run has a plan of its own
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createLampLoop(steps, show) {
  let isRunning = false;
  let promise;
  const play = async (rounds) => {
    try {
      let planned = Date.now();
      for (let round = 1; round <= rounds; round += 1) {
        for (const { name, ms } of steps) {
          show(name, round);
          planned += ms;
          await sleep(planned - Date.now());
          if (!isRunning) return 'stopped';
        }
      }
      return 'done';
    } finally {
      isRunning = false;
    }
  };
  return {
    start(rounds = Infinity) {
      if (!isRunning) {
        isRunning = true;
        promise = play(rounds);
      }
      return promise;
    },
    stop() {
      isRunning = false;
    },
  };
}

export default createLampLoop;
