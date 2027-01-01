// Right: The plan also says how many centimeters it uses.

function bestPlan(items, limit) {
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
  const { total, cm, names } = best[limit];
  return { total, cm, names: [...names] };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
