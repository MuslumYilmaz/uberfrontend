// Wrong: ignores the step list and always counts with steps of 1 and 2.
// Fails: counts the ways with one, two or three steps at a time
// Fails: counts different orders as different ways
// Fails: returns 0 when no combination of steps reaches the top
// Fails: ignores step sizes larger than the staircase
// Fails: gives the same answer whatever order the step sizes come in
// Fails: counts a tall staircase exactly and quickly
// Fails: gives matching counts for generated tall staircases
// Fails: agrees with a brute-force count on generated inputs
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
  return waysToClimb(n);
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
