// Wrong: The memory for earlier results does not know the order of the things, so a turned list gets its names in the old order.
// Fails: are right again when something was changed between two calls

const cache = new Map();

function solve(items, limit) {
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, picks: [] }));
  items.forEach(({ cm, price }, index) => {
    for (let space = limit; space >= cm; space--) {
      const from = best[space - cm];
      const total = from.total + price;
      const used = from.cm + cm;
      const now = best[space];
      if (total > now.total || (total === now.total && used < now.cm)) {
        best[space] = { total, cm: used, picks: [...from.picks, index] };
      }
    }
  });
  return best[limit];
}

function bestTotal(items, limit) {
  return solve(items, limit).total;
}

function bestPlan(items, limit) {
  const key = `${limit};${JSON.stringify(items.map((item) => JSON.stringify(item)).sort())}`;
  if (!cache.has(key)) {
    const { total, picks } = solve(items, limit);
    cache.set(key, { total, names: picks.map((index) => items[index].name) });
  }
  const { total, names } = cache.get(key);
  return { total, names: [...names] };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
