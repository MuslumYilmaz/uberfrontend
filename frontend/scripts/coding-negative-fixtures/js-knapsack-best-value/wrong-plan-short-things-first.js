// Wrong: goes through the short things first and keeps the first plan with the best sum.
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
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, chosen: [] }));
  const order = [...items.keys()].sort((a, b) => items[a].cm - items[b].cm);
  for (const index of order) {
    const { cm, price } = items[index];
    for (let space = limit; space >= cm; space -= 1) {
      const total = best[space - cm].total + price;
      if (total > best[space].total) best[space] = { total, chosen: [...best[space - cm].chosen, index] };
    }
  }
  const { total, chosen } = best[limit];
  return { total, names: chosen.sort((a, b) => a - b).map((index) => items[index].name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
