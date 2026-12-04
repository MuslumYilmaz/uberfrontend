// Right: counts per distinct value for the combinations and a set of every topping total for the desserts.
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
  const counts = new Map();
  for (const value of candidates) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const values = [...counts.keys()].sort((a, b) => a - b);
  const result = [];
  const chosen = [];
  const search = (index, remaining) => {
    if (remaining === 0) {
      result.push([...chosen]);
      return;
    }
    if (index === values.length || values[index] > remaining) {
      return;
    }
    const value = values[index];
    search(index + 1, remaining);
    let copies = 0;
    while (copies < counts.get(value) && value * (copies + 1) <= remaining) {
      chosen.push(value);
      copies++;
      search(index + 1, remaining - value * copies);
    }
    chosen.length -= copies;
  };
  search(0, target);
  return result;
}

function closestDessertCost(baseCosts, toppingCosts, target) {
  assertDessert(baseCosts, toppingCosts, target);
  let totals = new Set([0]);
  for (const topping of toppingCosts) {
    const next = new Set();
    for (const total of totals) {
      next.add(total);
      next.add(total + topping);
      next.add(total + 2 * topping);
    }
    totals = next;
  }
  let best = baseCosts[0];
  for (const base of baseCosts) {
    for (const total of totals) {
      const cost = base + total;
      const gap = Math.abs(cost - target);
      const bestGap = Math.abs(best - target);
      if (gap < bestGap || (gap === bestGap && cost < best)) {
        best = cost;
      }
    }
  }
  return best;
}

const combinationTargets = { combinationSumUnique, closestDessertCost };
export default combinationTargets;
