// Wrong: The memory for earlier results joins names and numbers with a dash and a slash, so one thing can look like two.
// Fails: are right again when something was changed between two calls

const cache = new Map();

function solve(items, limit) {
  const key = `${limit}/` + items.map(({ name, cm, price }) => `${name}-${cm}-${price}`).join('/');
  if (!cache.has(key)) {
    let best = Array.from({ length: limit + 1 }, () => ({ total: 0, names: [] }));
    for (const { name, cm, price } of items) {
      best = best.map((without, space) => {
        if (cm > space || best[space - cm].total + price <= without.total) return without;
        return { total: best[space - cm].total + price, names: [...best[space - cm].names, name] };
      });
    }
    const total = best[limit].total;
    cache.set(key, best.find((entry) => entry.total === total));
  }
  return cache.get(key);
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
