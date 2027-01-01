// Right: Promise.race between the timer and a promise that stop resolves; the timer is cleared after the race.
function createLampLoop(steps, show) {
  let current = null;
  const play = async (run, rounds) => {
    let planned = Date.now();
    try {
      for (let round = 1; round <= rounds; round += 1) {
        for (let i = 0; i < steps.length; i += 1) {
          show(steps[i].name, round);
          if (run.isStopped) return 'stopped';
          planned += steps[i].ms;
          let timer;
          const time = new Promise((resolve) => {
            timer = setTimeout(resolve, planned - Date.now(), 'time');
          });
          const winner = await Promise.race([time, run.stopped]);
          clearTimeout(timer);
          if (winner === 'stopped') return winner;
        }
      }
      return 'done';
    } finally {
      if (current === run) current = null;
    }
  };
  return {
    start(rounds = Infinity) {
      if (current) return current.promise;
      const run = { isStopped: false };
      run.stopped = new Promise((resolve) => {
        run.stop = () => {
          run.isStopped = true;
          resolve('stopped');
        };
      });
      current = run;
      run.promise = play(run, rounds);
      return run.promise;
    },
    stop() {
      current?.stop();
      current = null;
    },
  };
}

export default createLampLoop;
