// Wrong: The memory for earlier results puts names into its key as they are, so one thing can look like two.
// Fails: are right again when something was changed between two calls

const cache = new Map();

function solve(items, limit) {
  const key = `${limit};` + items.map(({ name, cm, price }) => `${name}:${cm}:${price}`).join(',');
  if (cache.has(key)) return cache.get(key);
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, names: [] }));
  for (const { name, cm, price } of items) {
    for (let space = limit; space >= cm; space--) {
      const from = best[space - cm];
      const total = from.total + price;
      const used = from.cm + cm;
      const now = best[space];
      if (total > now.total || (total === now.total && used < now.cm)) {
        best[space] = { total, cm: used, names: [...from.names, name] };
      }
    }
  }
  cache.set(key, best[limit]);
  return best[limit];
}

function bestTotal(items, limit) {
  return solve(items, limit).total;
}

function bestPlan(items, limit) {
  const { total, names } = solve(items, limit);
  return { total, names: [...names] };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
