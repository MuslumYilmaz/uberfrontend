// Right: the sorted search with an explicit stack instead of recursion, and the topping choices counted out as base-three numbers.
function assertPositiveIntegers(values, name, label) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects ${label} to be an array`);
  }
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (!(i in values) || typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
      throw new TypeError(`${name} expects ${label} to hold positive integers`);
    }
  }
}

function assertTarget(target, name) {
  if (typeof target !== 'number' || !Number.isInteger(target) || target < 0) {
    throw new TypeError(`${name} expects target to be a non-negative integer`);
  }
}

function assertDessert(baseCosts, toppingCosts, target) {
  assertPositiveIntegers(baseCosts, 'closestDessertCost', 'baseCosts');
  if (baseCosts.length === 0) {
    throw new TypeError('closestDessertCost expects at least one base');
  }
  assertPositiveIntegers(toppingCosts, 'closestDessertCost', 'toppingCosts');
  assertTarget(target, 'closestDessertCost');
}

function combinationSumUnique(candidates, target) {
  assertPositiveIntegers(candidates, 'combinationSumUnique', 'candidates');
  assertTarget(target, 'combinationSumUnique');
  const sorted = candidates.slice().sort((a, b) => a - b);
  const result = [];
  const stack = [{ start: 0, remaining: target, chosen: [] }];
  while (stack.length > 0) {
    const { start, remaining, chosen } = stack.pop();
    if (remaining === 0) {
      result.push(chosen);
      continue;
    }
    for (let i = start; i < sorted.length && sorted[i] <= remaining; i++) {
      if (i > start && sorted[i] === sorted[i - 1]) {
        continue;
      }
      stack.push({ start: i + 1, remaining: remaining - sorted[i], chosen: [...chosen, sorted[i]] });
    }
  }
  return result;
}

function closestDessertCost(baseCosts, toppingCosts, target) {
  assertDessert(baseCosts, toppingCosts, target);
  const totals = [];
  const choices = 3 ** toppingCosts.length;
  for (let code = 0; code < choices; code++) {
    let total = 0;
    let rest = code;
    for (const topping of toppingCosts) {
      total += (rest % 3) * topping;
      rest = Math.floor(rest / 3);
    }
    totals.push(total);
  }
  let best = null;
  for (const base of baseCosts) {
    for (const total of totals) {
      const cost = base + total;
      if (best === null || Math.abs(cost - target) < Math.abs(best - target) || (Math.abs(cost - target) === Math.abs(best - target) && cost < best)) {
        best = cost;
      }
    }
  }
  return best;
}

export default { combinationSumUnique, closestDessertCost };
