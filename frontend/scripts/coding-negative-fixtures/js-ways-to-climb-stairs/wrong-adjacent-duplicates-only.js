// Wrong: looks for duplicate step sizes only between neighbours, so [1, 2, 1] is accepted and its two 1s are counted twice.
// Fails: throws a TypeError for a bad step list
function assertStairs(n, name) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw new TypeError(`${name} expects n to be a non-negative integer`);
  }
}

function assertSteps(steps) {
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new TypeError('waysToClimbWith expects a non-empty array of step sizes');
  }
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (typeof step !== 'number' || !Number.isInteger(step) || step < 1 || (i > 0 && steps[i - 1] === step)) {
      throw new TypeError('waysToClimbWith expects distinct positive integer step sizes');
    }
  }
}

function waysToClimbWith(n, steps) {
  assertStairs(n, 'waysToClimbWith');
  assertSteps(steps);
  const ways = new Array(n + 1).fill(0);
  ways[0] = 1;
  for (let stair = 1; stair <= n; stair++) {
    for (const step of steps) {
      if (step <= stair) {
        ways[stair] += ways[stair - step];
      }
    }
  }
  return ways[n];
}

function waysToClimb(n) {
  assertStairs(n, 'waysToClimb');
  let twoBack = 1;
  let oneBack = 1;
  for (let stair = 2; stair <= n; stair++) {
    const current = oneBack + twoBack;
    twoBack = oneBack;
    oneBack = current;
  }
  return oneBack;
}

const stairs = { waysToClimb, waysToClimbWith };
export default stairs;
