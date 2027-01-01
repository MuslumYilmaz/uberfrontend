// Right: an async generator gives the steps one after the other, and a for await loop shows them.
const wait = (ms, signal) => new Promise((resolve) => {
  const timer = setTimeout(resolve, ms);
  signal.onabort = () => {
    clearTimeout(timer);
    resolve();
  };
  if (signal.aborted) signal.onabort();
});

function* places(steps, rounds) {
  let moment = 0;
  for (let round = 1; round <= rounds; round += 1) {
    for (const { name, ms } of steps) {
      moment += ms;
      yield { name, round, until: moment };
    }
  }
}

function createLampLoop(steps, show) {
  let run = null;
  const play = async (me, rounds) => {
    const begin = performance.now();
    try {
      for (const { name, round, until } of places(steps, rounds)) {
        show(name, round);
        await wait(begin + until - performance.now(), me.signal);
        if (me.signal.aborted) return 'stopped';
      }
      return 'done';
    } finally {
      if (run === me) run = null;
    }
  };
  let promise;
  return {
    start(rounds = Infinity) {
      if (run) return promise;
      run = new AbortController();
      promise = play(run, rounds);
      return promise;
    },
    stop() {
      run?.abort();
      run = null;
    },
  };
}

export default createLampLoop;
