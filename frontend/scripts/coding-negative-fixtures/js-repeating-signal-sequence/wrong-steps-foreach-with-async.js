// Wrong: forEach does not wait for an async function, so all steps of the list begin at the same moment.
// Fails: the first step is shown before start returns
// Fails: each step lasts for its own time, and after the last one comes the first
// Fails: a step can last for a whole day
// Fails: show gets the name and the number of the round, and nothing else
// Fails: the same step object can be in the list more than once
// Fails: without rounds, the loop goes on and on
// Fails: after the last round, nothing more is shown and no timer waits
// Fails: a second start during a run begins no second loop
// Fails: a second start returns the same promise and does not change the rounds
// Fails: after the last round, start begins a new run with the first step and round 1
// Fails: a new run can begin as soon as the promise has resolved
// Fails: after stop, no more steps are shown
// Fails: the promise resolves with stopped at once, and not at the end of the step
// Fails: after stop, no timer waits
// Fails: stop does nothing when nothing runs
// Fails: start in the line after stop begins with the first step again
// Fails: a stopped run does not come back after quick changes of stop and start
// Fails: show can call stop
// Fails: after a stop in the first step, start works in the next line
// Fails: ends the run, and the promise rejects with this error
// Fails: in the first step, start does not throw: its promise rejects
// Fails: after an error, start begins a new run, also in the next line
// Fails: a new run can begin in the catch of the promise
// Fails: an AbortError from show is an error too, and not a stop
// Fails: two loops can run at the same time
// Fails: when one loop stops, the other one goes on
// Fails: two loops can have the same list or the same show
// Fails: late timers do not add up
// Fails: the time that show needs does not add up
// Fails: late timers and a slow show together do not add up
// Fails: after 1,000 steps, the loop is still on its plan
// Fails: every run has a plan of its own
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createLampLoop(steps, show) {
  let stopped = false;
  return {
    async start(rounds = Infinity) {
      stopped = false;
      for (let round = 1; round <= rounds && !stopped; round += 1) {
        steps.forEach(async ({ name, ms }) => {
          if (!stopped) show(name, round);
          await sleep(ms);
        });
        await sleep(steps.reduce((sum, { ms }) => sum + ms, 0));
      }
      return stopped ? 'stopped' : 'done';
    },
    stop() {
      stopped = true;
    },
  };
}

export default createLampLoop;
