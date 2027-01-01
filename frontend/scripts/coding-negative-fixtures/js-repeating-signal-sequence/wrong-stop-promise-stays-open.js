// Wrong: stop clears the timer, and nobody resolves the promise.
// Fails: the promise resolves with stopped at once, and not at the end of the step
// Fails: stop does nothing when nothing runs
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
// Fails: when one loop stops, the other one goes on
function createLampLoop(steps, show) {
  let timer;
  let promise = null;
  let settle;
  let place;
  let round;
  let lastRound;
  let planned;

  function end(way, value) {
    clearTimeout(timer);
    promise = null;
    settle[way](value);
  }

  function next() {
    if (place === steps.length) {
      place = 0;
      round += 1;
    }
    if (round > lastRound) return end('resolve', 'done');
    const mine = promise;
    const { name, ms } = steps[place];
    try {
      show(name, round);
    } catch (error) {
      return end('reject', error);
    }
    if (promise !== mine) return;
    place += 1;
    planned += ms;
    timer = setTimeout(next, planned - Date.now());
  }

  return {
    start(rounds = Infinity) {
      if (promise) return promise;
      const mine = new Promise((resolve, reject) => {
        settle = { resolve, reject };
      });
      promise = mine;
      place = 0;
      round = 1;
      lastRound = rounds;
      planned = Date.now();
      next();
      return mine;
    },
    stop() {
      clearTimeout(timer);
      promise = null;
    },
  };
}

export default createLampLoop;
