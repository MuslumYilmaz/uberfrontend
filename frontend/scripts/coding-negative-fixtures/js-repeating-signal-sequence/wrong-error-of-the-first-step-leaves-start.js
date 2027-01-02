// Wrong: The first step is shown outside of the try, so start throws.
// Fails: in the first step, start does not throw: its promise rejects
// Fails: after an error, start begins a new run, also in the next line
// Fails: an AbortError from show is an error too, and not a stop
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
      end('reject', error);
      if (round === 1 && place === 0) {
        mine.catch(() => {});
        throw error;
      }
      return;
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
