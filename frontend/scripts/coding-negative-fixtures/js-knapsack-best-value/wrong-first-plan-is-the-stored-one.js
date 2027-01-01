// Wrong: The first plan for a list is the object in the memory itself, so a change by the caller comes back in the next call.
// Fails: are right again when something was changed between two calls

const cache = new Map();

function solve(items, limit) {
  let cells = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, names: [] }));
  for (const { name, cm, price } of items) {
    cells = cells.map((without, space) => {
      if (cm > space) return without;
      const rest = cells[space - cm];
      const total = rest.total + price;
      const used = rest.cm + cm;
      if (total > without.total || (total === without.total && used < without.cm)) {
        return { total, cm: used, names: [...rest.names, name] };
      }
      return without;
    });
  }
  const { total, names } = cells[limit];
  return { total, names };
}

function bestPlan(items, limit) {
  const key = JSON.stringify([items, limit]);
  const known = cache.get(key);
  if (known) return { total: known.total, names: [...known.names] };
  const plan = solve(items, limit);
  cache.set(key, plan);
  return plan;
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

export default { bestTotal, bestPlan };
