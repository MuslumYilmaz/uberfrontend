// Right: the timer only wakes the code up, and the step comes from performance.now().
function createLampLoop(steps, show) {
  const length = steps.reduce((sum, { ms }) => sum + ms, 0);
  let run = null;
  const end = (way, value) => {
    const { timer, [way]: tell } = run;
    clearTimeout(timer);
    run = null;
    tell(value);
  };
  const wake = (me) => {
    const passed = performance.now() - me.begin;
    if (passed >= me.rounds * length) return end('resolve', 'done');
    let over = Math.floor(passed / length) * length;
    const round = over / length + 1;
    let i = 0;
    while (over + steps[i].ms <= passed) {
      over += steps[i].ms;
      i += 1;
    }
    try {
      show(steps[i].name, round);
    } catch (error) {
      return end('reject', error);
    }
    if (run === me) me.timer = setTimeout(wake, me.begin + over + steps[i].ms - performance.now(), me);
  };
  return {
    start(rounds = Infinity) {
      if (run) return run.promise;
      const me = { rounds, begin: performance.now() };
      me.promise = new Promise((resolve, reject) => Object.assign(me, { resolve, reject }));
      run = me;
      wake(me);
      return me.promise;
    },
    stop() {
      if (run) end('resolve', 'stopped');
    },
  };
}

export default createLampLoop;
