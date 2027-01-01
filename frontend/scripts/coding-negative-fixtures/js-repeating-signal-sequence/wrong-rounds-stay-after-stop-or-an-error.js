// Wrong: The number of rounds is only forgotten after the last round, and not after stop or an error.
// Fails: a new run without rounds goes on, also after a run of one round that stopped or broke
function createLampLoop(steps, show) {
  let timer;
  let promise = null;
  let settle;
  let place;
  let round;
  let lastRound = null;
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
    if (lastRound !== null && round > lastRound) {
      lastRound = null;
      return end('resolve', 'done');
    }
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
    start(rounds) {
      if (promise) return promise;
      const mine = new Promise((resolve, reject) => {
        settle = { resolve, reject };
      });
      promise = mine;
      place = 0;
      round = 1;
      if (rounds !== undefined) lastRound = rounds;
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
