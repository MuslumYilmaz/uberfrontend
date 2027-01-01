// Wrong: The state stands outside of the function, so all lamps use the same one.
// Fails: the first step is shown before start returns
// Fails: each step lasts for its own time, and after the last one comes the first
// Fails: a step can last for a whole day
// Fails: show gets the name and the number of the round, and nothing else
// Fails: a list can have one step only
// Fails: the same step object can be in the list more than once
// Fails: without rounds, the loop goes on and on
// Fails: the promise resolves with done when the last step of the last round is over
// Fails: after the last round, nothing more is shown and no timer waits
// Fails: a second start during a run begins no second loop
// Fails: a second start returns the same promise and does not change the rounds
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: a new run can begin as soon as the promise has resolved
// Fails: after stop, no more steps are shown
// Fails: ends the run, and the promise rejects with this error
// Fails: in the first step, start does not throw: its promise rejects
// Fails: after an error, start begins a new run, also in the next line
// Fails: a new run can begin in the catch of the promise
// Fails: an AbortError from show is an error too, and not a stop
// Fails: two loops can run at the same time
// Fails: when one loop stops, the other one goes on
// Fails: two loops can have the same list or the same show
let timer;
let promise = null;
let resolvePromise;

function createLampLoop(steps, show) {
  const end = (way) => {
    clearTimeout(timer);
    promise = null;
    resolvePromise(way);
  };
  return {
    start(rounds = Infinity) {
      if (promise) return promise;
      promise = new Promise((resolve) => {
        resolvePromise = resolve;
      });
      const mine = promise;
      let count = 0;
      let planned = Date.now();
      const next = () => {
        if (count === rounds * steps.length) return end('done');
        const { name, ms } = steps[count % steps.length];
        show(name, Math.floor(count / steps.length) + 1);
        if (promise !== mine) return;
        count += 1;
        planned += ms;
        timer = setTimeout(next, planned - Date.now());
      };
      next();
      return mine;
    },
    stop() {
      if (promise) end('stopped');
    },
  };
}

export default createLampLoop;
