// Wrong: The memory for earlier results uses a key without a sign between the numbers, so 1 cm and 23 euros look like 12 cm and 3 euros.
// Fails: are right again when something was changed between two calls

const cache = new Map();

function solve(items, limit) {
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, names: [] }));
  for (const { name, cm, price } of items) {
    for (let space = limit; space >= cm; space -= 1) {
      const before = best[space - cm];
      const total = before.total + price;
      const used = before.cm + cm;
      if (total > best[space].total || (total === best[space].total && used < best[space].cm)) {
        best[space] = { total, cm: used, names: [...before.names, name] };
      }
    }
  }
  return best[limit];
}

function bestPlan(items, limit) {
  const key = `${limit}:${items.map(({ name, cm, price }) => `${name}${cm}${price}`).join()}`;
  if (!cache.has(key)) cache.set(key, solve(items, limit));
  const { total, names } = cache.get(key);
  return { total, names: [...names] };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
