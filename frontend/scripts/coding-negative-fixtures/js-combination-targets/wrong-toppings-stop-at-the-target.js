// Wrong: never adds a topping that would take the cost past the target, so a dessert just above the target is never considered even when it is the closest.
// Fails: closestDessertCost returns the closest cost with exactly one base and at most two of each topping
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
  const sorted = [...candidates].sort((a, b) => a - b);
  const result = [];
  const chosen = [];
  const search = (start, remaining) => {
    if (remaining === 0) {
      result.push([...chosen]);
      return;
    }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > remaining) {
        break;
      }
      if (i > start && sorted[i] === sorted[i - 1]) {
        continue;
      }
      chosen.push(sorted[i]);
      search(i + 1, remaining - sorted[i]);
      chosen.pop();
    }
  };
  search(0, target);
  return result;
}

function closestDessertCost(baseCosts, toppingCosts, target) {
  assertDessert(baseCosts, toppingCosts, target);
  let best = Infinity;
  const consider = (cost) => {
    const gap = Math.abs(cost - target);
    const bestGap = Math.abs(best - target);
    if (gap < bestGap || (gap === bestGap && cost < best)) {
      best = cost;
    }
  };
  const addToppings = (index, cost) => {
    if (cost > target && cost - target >= Math.abs(best - target)) {
      return;
    }
    if (index === toppingCosts.length) {
      consider(cost);
      return;
    }
    for (let amount = 0; amount <= 2; amount++) {
      const next = cost + amount * toppingCosts[index];
      if (amount > 0 && next > target) {
        break;
      }
      addToppings(index + 1, next);
    }
  };
  for (const base of baseCosts) {
    addToppings(0, base);
  }
  return best;
}

const combinationTargets = { combinationSumUnique, closestDessertCost };
export default combinationTargets;
