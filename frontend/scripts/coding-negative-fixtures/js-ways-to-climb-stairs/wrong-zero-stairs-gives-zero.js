// Wrong: answers 0 for a staircase with no stairs, although the empty climb is one way.
// Fails: returns 1 for a staircase with no stairs
// Fails: agrees with a brute-force count on generated inputs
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
  assertSteps(steps);
  if (n === 0) {
    return 0;
  }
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
  if (n === 0) {
    return 0;
  }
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
