// Wrong: computes waysToClimb with Binet's closed form in floating point, which is already off by one at n = 70.
// Fails: counts a tall staircase exactly and quickly
// Fails: gives matching counts for generated tall staircases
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
  const root = Math.sqrt(5);
  return Math.round(Math.pow((1 + root) / 2, n + 1) / root);
}

const stairs = { waysToClimb, waysToClimbWith };
export default stairs;
