// Right: a window of recent counts, as wide as the largest step that fits the staircase, instead of a full table, so the memory does not grow with n.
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
    return 1;
  }
  const span = Math.max(1, ...steps.filter((step) => step <= n));
  const recent = new Array(span).fill(0);
  recent[0] = 1;
  let latest = 0;
  for (let stair = 1; stair <= n; stair++) {
    let total = 0;
    for (const step of steps) {
      if (step <= stair) {
        total += recent[(stair - step) % span];
      }
    }
    recent[stair % span] = total;
    latest = total;
  }
  return latest;
}

function waysToClimb(n) {
  assertStairs(n, 'waysToClimb');
  return waysToClimbWith(n, [1, 2]);
}

export default { waysToClimb, waysToClimbWith };
