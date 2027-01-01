// Wrong: looks for the chosen objects in the list, so an object that stands there twice is found twice.
// Fails: takes different things with the same name for different things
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
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, names: [] }));
  for (const item of items) {
    const { cm, price } = item;
    for (let space = limit; space >= cm; space -= 1) {
      const rest = best[space - cm];
      const next = { total: rest.total + price, cm: rest.cm + cm, names: [...rest.names, item] };
      const old = best[space];
      if (next.total > old.total || (next.total === old.total && next.cm < old.cm)) best[space] = next;
    }
  }
  const { total, names } = best[limit];
  return { total, names: items.filter((item) => names.includes(item)).map((item) => item.name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
