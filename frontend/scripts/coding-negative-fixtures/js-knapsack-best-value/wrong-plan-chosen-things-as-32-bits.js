// Wrong: remembers the chosen things as the bits of one number, and there are only 32.
// Fails: bestPlan is right for up to 40 things, in time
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
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, chosen: 0 }));
  items.forEach(({ cm, price }, index) => {
    for (let space = limit; space >= cm; space -= 1) {
      const rest = best[space - cm];
      const next = { total: rest.total + price, cm: rest.cm + cm, chosen: rest.chosen | (1 << index) };
      const old = best[space];
      if (next.total > old.total || (next.total === old.total && next.cm < old.cm)) best[space] = next;
    }
  });
  const { total, chosen } = best[limit];
  return { total, names: items.filter((_, index) => chosen & (1 << index)).map((item) => item.name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
