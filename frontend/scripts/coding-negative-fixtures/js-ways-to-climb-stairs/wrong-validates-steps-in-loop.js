// Wrong: checks each step size only while counting, so with n = 0 the loop never runs and a bad step list is accepted.
// Fails: checks the step list even when there are no stairs
function assertStairs(n, name) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw new TypeError(`${name} expects n to be a non-negative integer`);
  }
}

function assertSteps(steps) {
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new TypeError('waysToClimbWith expects a non-empty array of step sizes');
  }
  const seen = new Set();
  for (const step of steps) {
    if (typeof step !== 'number' || !Number.isInteger(step) || step < 1 || seen.has(step)) {
      throw new TypeError('waysToClimbWith expects distinct positive integer step sizes');
    }
    seen.add(step);
  }
}

function waysToClimbWith(n, steps) {
  assertStairs(n, 'waysToClimbWith');
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new TypeError('waysToClimbWith expects a non-empty array of step sizes');
  }
  const ways = new Array(n + 1).fill(0);
  ways[0] = 1;
  for (let stair = 1; stair <= n; stair++) {
    const seen = new Set();
    for (const step of steps) {
      if (typeof step !== 'number' || !Number.isInteger(step) || step < 1 || seen.has(step)) {
        throw new TypeError('waysToClimbWith expects distinct positive integer step sizes');
      }
      seen.add(step);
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
