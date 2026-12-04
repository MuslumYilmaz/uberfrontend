// Right: memoised recursion from the top.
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
  const memo = new Map([[0, 1]]);
  const count = (stair) => {
    if (stair < 0) {
      return 0;
    }
    if (memo.has(stair)) {
      return memo.get(stair);
    }
    let total = 0;
    for (const step of steps) {
      total += count(stair - step);
    }
    memo.set(stair, total);
    return total;
  };
  return count(n);
}

function waysToClimb(n) {
  assertStairs(n, 'waysToClimb');
  return waysToClimbWith(n, [1, 2]);
}

const stairs = { waysToClimb, waysToClimbWith };
export default stairs;
