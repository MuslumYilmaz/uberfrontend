// Right: all timers of one round are set together, each one for its planned moment.
function createLampLoop(steps, show) {
  let timers = new Set();
  let promise = null;
  let settle;
  const end = (way, value) => {
    timers.forEach((timer) => clearTimeout(timer));
    timers = new Set();
    promise = null;
    settle[way](value);
  };
  const at = (moment, work) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      work();
    }, moment - Date.now());
    timers.add(timer);
  };
  const playRound = (round, rounds, begin) => {
    if (round > rounds) return end('resolve', 'done');
    const mine = promise;
    const showStep = (name) => {
      try {
        show(name, round);
      } catch (error) {
        end('reject', error);
      }
    };
    showStep(steps[0].name);
    if (promise !== mine) return;
    let moment = begin + steps[0].ms;
    for (const { name, ms } of steps.slice(1)) {
      at(moment, () => showStep(name));
      moment += ms;
    }
    at(moment, () => playRound(round + 1, rounds, moment));
  };
  return {
    start(rounds = Infinity) {
      if (promise) return promise;
      const mine = new Promise((resolve, reject) => {
        settle = { resolve, reject };
      });
      promise = mine;
      playRound(1, rounds, Date.now());
      return mine;
    },
    stop() {
      if (promise) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
