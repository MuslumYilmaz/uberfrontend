// Wrong: one number for the sum and the free space, but the free space is counted again for each thing.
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
  const best = Array.from({ length: limit + 1 }, () => ({ score: 0, names: [] }));
  for (const { name, cm, price } of items) {
    for (let space = limit; space >= cm; space -= 1) {
      const score = best[space - cm].score + price * 100000 + (500 - cm);
      if (score > best[space].score) best[space] = { score, names: [...best[space - cm].names, name] };
    }
  }
  return { total: Math.floor(best[limit].score / 100000), names: best[limit].names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
