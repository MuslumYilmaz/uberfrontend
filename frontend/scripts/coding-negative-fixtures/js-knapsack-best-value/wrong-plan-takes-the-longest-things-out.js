// Wrong: takes the longest things out as long as the best sum stays the same.
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: finds a best plan for 24 small examples
function bestTotal(items, limit) {
  // best[space]: the best sum on this many centimeters, with the things so far
  const best = new Array(limit + 1).fill(0);
  for (const { cm, price } of items) {
    // From the long tables to the short ones: best[space - cm] is still without this thing.
    for (let space = limit; space >= cm; space -= 1) {
      best[space] = Math.max(best[space], best[space - cm] + price);
    }
  }
  return best[limit];
}

function bestPlan(items, limit) {
  const total = bestTotal(items, limit);
  let left = [...items.keys()];
  for (const index of [...left].sort((a, b) => items[b].cm - items[a].cm)) {
    const without = left.filter((other) => other !== index);
    if (bestTotal(without.map((other) => items[other]), limit) === total) left = without;
  }
  return { total, names: left.map((index) => items[index].name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
