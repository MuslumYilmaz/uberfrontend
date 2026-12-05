// Wrong: sorts a copy of the step sizes with the default sort, which compares them as strings, then stops at the first size larger than the stair, so [3, 12] skips the 3.
// Fails: gives the same answer whatever order the step sizes come in
// Fails: gives matching counts for generated tall staircases
// Fails: handles step sizes with more than one digit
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
  const sorted = [...steps].sort();
  for (let stair = 1; stair <= n; stair++) {
    for (const step of sorted) {
      if (step > stair) {
        break;
      }
      ways[stair] += ways[stair - step];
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
