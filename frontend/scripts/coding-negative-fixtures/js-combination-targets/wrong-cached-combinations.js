// Wrong: caches each answer under the sorted candidates and the target and hands back the same arrays, so a caller that changes one result changes the next.
// Fails: combinationSumUnique returns new arrays on every call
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

const cache = new Map();

function combinationSumUnique(candidates, target) {
  assertPositiveIntegers(candidates, 'combinationSumUnique', 'candidates');
  assertTarget(target, 'combinationSumUnique');
  const sorted = [...candidates].sort((a, b) => a - b);
  const key = `${sorted.join(',')}|${target}`;
  if (cache.has(key)) {
    return cache.get(key);
  }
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
  cache.set(key, result);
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
      addToppings(index + 1, cost + amount * toppingCosts[index]);
    }
  };
  for (const base of baseCosts) {
    addToppings(0, base);
  }
  return best;
}

const combinationTargets = { combinationSumUnique, closestDessertCost };
export default combinationTargets;
