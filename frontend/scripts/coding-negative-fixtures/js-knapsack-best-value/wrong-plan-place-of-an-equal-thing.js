// Wrong: looks up the place of a chosen thing by its values and finds the first of two equal things.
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
  const list = items.map((item) => ({ ...item })).sort((a, b) => b.price - a.price);
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, chosen: [] }));
  for (const item of list) {
    for (let space = limit; space >= item.cm; space -= 1) {
      const rest = best[space - item.cm];
      const next = { total: rest.total + item.price, cm: rest.cm + item.cm, chosen: [...rest.chosen, item] };
      const old = best[space];
      if (next.total > old.total || (next.total === old.total && next.cm < old.cm)) best[space] = next;
    }
  }
  const place = ({ name, cm, price }) => items.findIndex((item) => item.name === name && item.cm === cm && item.price === price);
  const { total, chosen } = best[limit];
  return { total, names: chosen.sort((a, b) => place(a) - place(b)).map((item) => item.name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
