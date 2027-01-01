// Wrong: The last step of a round already gets the number of the next round.
// Fails: show gets the name and the number of the round, and nothing else
// Fails: a list can have one step only
// Fails: without rounds, the loop goes on and on
// Fails: a second start during a run begins no second loop
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: a new run can begin as soon as the promise has resolved
// Fails: start in the line after stop begins with the first step again
// Fails: after an error, start begins a new run, also in the next line
// Fails: two loops can run at the same time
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
      show(name, place === steps.length - 1 ? round + 1 : round);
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
