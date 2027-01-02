// Wrong: A step is shown only when its name is another one than before.
// Fails: a list can have one step only
// Fails: the same step object can be in the list more than once
// Fails: without rounds, the loop goes on and on
// Fails: after the last round, nothing more is shown and no timer waits
// Fails: two loops can have the same list or the same show
// Fails: the time that show needs does not add up
function createLampLoop(steps, show) {
  let timer;
  let shown;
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
      if (place === 0 && round === 1) shown = null;
      if (name !== shown) show(name, round);
      shown = name;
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
