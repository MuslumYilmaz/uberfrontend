// Wrong: The memory for earlier results puts a tilde between all parts, but a name can have a tilde, too.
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
  return cells[limit];
}

function bestPlan(items, limit) {
  const key = `${limit}~${items.map(({ name, cm, price }) => `${name}~${cm}~${price}`).join('~')}`;
  if (!cache.has(key)) cache.set(key, solve(items, limit));
  const { total, names } = cache.get(key);
  return { total, names: [...names] };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

export default { bestTotal, bestPlan };
