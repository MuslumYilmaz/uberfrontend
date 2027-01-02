// Right: has one row, and each place in it holds a whole plan. Of two equal plans, it takes the later one.
function bestTotal(items, limit) {
  let row = Array(limit + 1).fill(0);
  items.forEach(({ cm, price }) => {
    row = row.map((sum, space) => Math.max(sum, (row[space - cm] ?? -Infinity) + price));
  });
  return row[limit];
}

function bestPlan(items, limit) {
  const plans = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, names: [] }));
  for (const { name, cm, price } of items) {
    for (let space = limit; space >= cm; space -= 1) {
      const rest = plans[space - cm];
      const next = { total: rest.total + price, cm: rest.cm + cm, names: rest.names.concat(name) };
      const old = plans[space];
      if (next.total > old.total || (next.total === old.total && next.cm <= old.cm)) plans[space] = next;
    }
  }
  return { total: plans[limit].total, names: plans[limit].names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
