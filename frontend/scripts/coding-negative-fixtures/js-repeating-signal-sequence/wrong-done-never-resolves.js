// Wrong: The timers end, but nobody resolves the promise after the last round.
// Fails: the promise resolves with done when the last step of the last round is over
// Fails: after the last round, nothing more is shown and no timer waits
// Fails: a second start returns the same promise and does not change the rounds
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: a new run can begin as soon as the promise has resolved
// Fails: stop does nothing when nothing runs
// Fails: start in the line after stop begins with the first step again
// Fails: after a stop in the first step, start works in the next line
// Fails: after an error, start begins a new run, also in the next line
// Fails: a new run can begin in the catch of the promise
// Fails: two loops can run at the same time
// Fails: when one loop stops, the other one goes on
// Fails: two loops can have the same list or the same show
// Fails: late timers do not add up
// Fails: the time that show needs does not add up
// Fails: late timers and a slow show together do not add up
// Fails: after 1,000 steps, the loop is still on its plan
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
    if (round > lastRound) return clearTimeout(timer);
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
      if (promise) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
