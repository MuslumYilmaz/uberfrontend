// Wrong: The names are sorted by items.indexOf, which finds the first place of a thing that stands in the list twice.
// Fails: takes different things with the same name for different things

function solve(items, limit) {
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, chosen: [] }));
  for (const item of [...items].sort((a, b) => a.cm - b.cm)) {
    for (let space = limit; space >= item.cm; space -= 1) {
      const before = best[space - item.cm];
      if (before.total + item.price > best[space].total) {
        best[space] = { total: before.total + item.price, chosen: [...before.chosen, item] };
      }
    }
  }
  const total = best[limit].total;
  return best.find((entry) => entry.total === total);
}

function bestTotal(items, limit) {
  return solve(items, limit).total;
}

function bestPlan(items, limit) {
  const { total, chosen } = solve(items, limit);
  const names = [...chosen]
    .sort((a, b) => items.indexOf(a) - items.indexOf(b))
    .map((item) => item.name);
  return { total, names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
