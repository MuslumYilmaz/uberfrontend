// Wrong: The list is sorted by time before the loop begins.
// Fails: the first step is shown before start returns
// Fails: each step lasts for its own time, and after the last one comes the first
// Fails: a step can last for a whole day
// Fails: the same step object can be in the list more than once
// Fails: without rounds, the loop goes on and on
// Fails: the list stays as it is
// Fails: a second start during a run begins no second loop
// Fails: after stop, no more steps are shown
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
// Fails: ends the run, and the promise rejects with this error
// Fails: two loops can run at the same time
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
      steps.sort((a, b) => a.ms - b.ms);
      place = 0;
      round = 1;
      lastRound = rounds;
      planned = Date.now();
      next();
      return mine;
    },
    stop() {
      if (promise) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
