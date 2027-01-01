// Right: the planned moment of each step comes from the number of the round and the sums of the list.
function createLampLoop(steps, show) {
  const ends = [];
  for (const { ms } of steps) ends.push((ends.at(-1) ?? 0) + ms);
  const length = ends.at(-1);
  let stopRun = null;
  let promise = null;
  return {
    start(rounds) {
      if (promise) return promise;
      const begin = Date.now();
      let over = false;
      let timer;
      const mine = new Promise((resolve, reject) => {
        const finish = (tell, value) => {
          over = true;
          clearTimeout(timer);
          stopRun = null;
          promise = null;
          tell(value);
        };
        stopRun = () => finish(resolve, 'stopped');
        const go = (round, i) => {
          try {
            show(steps[i].name, round);
          } catch (error) {
            finish(reject, error);
          }
          if (over) return;
          const moment = begin + (round - 1) * length + ends[i];
          timer = setTimeout(() => {
            if (i + 1 < steps.length) go(round, i + 1);
            else if (round === rounds) finish(resolve, 'done');
            else go(round + 1, 0);
          }, moment - Date.now());
        };
        go(1, 0);
      });
      if (!over) promise = mine;
      return mine;
    },
    stop() {
      stopRun?.();
    },
  };
}

export default createLampLoop;
