// Wrong: takes the most expensive things first.
// Fails: returns the best sum for tables of different lengths
// Fails: can leave out the most expensive thing
// Fails: finds the best sum for 24 small examples
// Fails: returns the best sum and the names for it
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: takes different things with the same name for different things
// Fails: finds a best plan for 24 small examples
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const chosen = new Set();
  let free = limit;
  let total = 0;
  for (const item of [...items].sort((a, b) => b.price - a.price)) {
    if (item.cm > free) continue;
    chosen.add(item);
    free -= item.cm;
    total += item.price;
  }
  return { total, names: items.filter((item) => chosen.has(item)).map((item) => item.name) };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
