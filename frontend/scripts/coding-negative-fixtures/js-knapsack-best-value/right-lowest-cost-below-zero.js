// Right: looks for the lowest cost, where a price counts below zero, so the sum for an empty table is -0.
function costs(items, limit) {
  const rows = [new Array(limit + 1).fill(0)];
  for (const { cm, price } of items) {
    const row = rows[rows.length - 1];
    rows.push(row.map((cost, space) => (space < cm ? cost : Math.min(cost, row[space - cm] - price))));
  }
  return rows;
}

function bestTotal(items, limit) {
  return -costs(items, limit)[items.length][limit];
}

function bestPlan(items, limit) {
  const rows = costs(items, limit);
  const lowest = rows[items.length][limit];
  let space = rows[items.length].indexOf(lowest);
  const names = [];
  for (let count = items.length; count > 0; count -= 1) {
    if (rows[count][space] === rows[count - 1][space]) continue;
    names.unshift(items[count - 1].name);
    space -= items[count - 1].cm;
  }
  return { total: -lowest, names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
