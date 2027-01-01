// Wrong: An interval looks at the clock every 100 ms, so steps can come too late.
// Fails: each step lasts for its own time, and after the last one comes the first
// Fails: a step can last for a whole day
// Fails: without rounds, the loop goes on and on
// Fails: two loops can have the same list or the same show
// Fails: late timers do not add up
// Fails: the time that show needs does not add up
// Fails: after 1,000 steps, the loop is still on its plan
function createLampLoop(steps, show) {
  let timer;
  let promise = null;
  let settle;
  const end = (way, value) => {
    clearInterval(timer);
    promise = null;
    settle[way](value);
  };
  return {
    start(rounds = Infinity) {
      if (promise) return promise;
      const mine = new Promise((resolve, reject) => {
        settle = { resolve, reject };
      });
      promise = mine;
      let count = 0;
      let planned = Date.now();
      const look = () => {
        while (promise === mine && Date.now() >= planned) {
          if (count === rounds * steps.length) return end('resolve', 'done');
          const { name, ms } = steps[count % steps.length];
          try {
            show(name, Math.floor(count / steps.length) + 1);
          } catch (error) {
            return end('reject', error);
          }
          count += 1;
          planned += ms;
        }
      };
      look();
      if (promise === mine) timer = setInterval(look, 100);
      return mine;
    },
    stop() {
      if (promise) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
