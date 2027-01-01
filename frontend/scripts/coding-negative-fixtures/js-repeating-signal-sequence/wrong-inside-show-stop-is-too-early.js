// Wrong: After show, the code sets the next timer without asking whether the run is over.
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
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
