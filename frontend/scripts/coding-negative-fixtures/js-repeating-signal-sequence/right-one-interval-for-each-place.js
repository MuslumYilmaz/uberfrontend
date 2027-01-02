// Right: each place of the list has one interval with the length of a round, planned from the moment of start.
function createLampLoop(steps, show) {
  const length = steps.reduce((sum, { ms }) => sum + ms, 0);
  let run = null;
  const end = (way, value) => {
    const { timers, [way]: tell } = run;
    timers.forEach((timer) => {
      clearTimeout(timer);
      clearInterval(timer);
    });
    run = null;
    tell(value);
  };
  return {
    start(rounds = Infinity) {
      if (run) return run.promise;
      const me = { timers: [] };
      me.promise = new Promise((resolve, reject) => Object.assign(me, { resolve, reject }));
      run = me;
      const begin = Date.now();
      const call = (i, round) => {
        try {
          show(steps[i].name, round);
        } catch (error) {
          end('reject', error);
        }
      };
      const everyRound = (i) => {
        let round = 1;
        const timer = setInterval(() => {
          round += 1;
          if (round > rounds) clearInterval(timer);
          else call(i, round);
        }, length);
        me.timers.push(timer);
        call(i, round);
      };
      everyRound(0);
      let offset = 0;
      for (let i = 1; i < steps.length && run === me; i += 1) {
        offset += steps[i - 1].ms;
        me.timers.push(setTimeout(everyRound, begin + offset - Date.now(), i));
      }
      if (run === me && rounds !== Infinity) me.timers.push(setTimeout(end, begin + rounds * length - Date.now(), 'resolve', 'done'));
      return me.promise;
    },
    stop() {
      if (run) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
