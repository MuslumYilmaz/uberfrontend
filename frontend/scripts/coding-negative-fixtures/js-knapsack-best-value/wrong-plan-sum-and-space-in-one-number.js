// Wrong: puts the sum and the space into one number, with a factor that is too small.
// Fails: takes a higher sum also when it needs much more space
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
  const best = Array.from({ length: limit + 1 }, () => ({ score: 0, total: 0, names: [] }));
  for (const { name, cm, price } of items) {
    for (let space = limit; space >= cm; space -= 1) {
      const rest = best[space - cm];
      const score = rest.score + price * 100 - cm;
      if (score > best[space].score) best[space] = { score, total: rest.total + price, names: [...rest.names, name] };
    }
  }
  const { total, names } = best[limit];
  return { total, names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
