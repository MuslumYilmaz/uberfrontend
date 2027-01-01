// Wrong: The plan begins when the loop is made, and not when it starts.
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: stop does nothing when nothing runs
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: after an error, start begins a new run, also in the next line
// Fails: two loops can run at the same time
// Fails: when one loop stops, the other one goes on
// Fails: every run has a plan of its own
function createLampLoop(steps, show) {
  let timer;
  let promise = null;
  let settle;
  let place;
  let round;
  let lastRound;
  let planned = Date.now();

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
      next();
      return mine;
    },
    stop() {
      if (promise) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
