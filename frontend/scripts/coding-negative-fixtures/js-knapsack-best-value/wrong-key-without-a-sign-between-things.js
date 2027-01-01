// Wrong: The memory for earlier results puts the numbers of two things side by side without a sign between them, so different lists share one key.
// Fails: are right again when something was changed between two calls

const totals = new Map();

function bestTotal(items, limit) {
  const key = limit + '|' + items.map(({ cm, price }) => `${cm},${price}`).join('');
  if (totals.has(key)) return totals.get(key);
  const best = new Array(limit + 1).fill(0);
  for (const { cm, price } of items) {
    for (let space = limit; space >= cm; space -= 1) {
      best[space] = Math.max(best[space], best[space - cm] + price);
    }
  }
  totals.set(key, best[limit]);
  return best[limit];
}

function bestPlan(items, limit) {
  const rows = [new Array(limit + 1).fill(0)];
  for (const { cm, price } of items) {
    const above = rows[rows.length - 1];
    rows.push(above.map((without, space) => (
      space < cm ? without : Math.max(without, above[space - cm] + price)
    )));
  }
  const total = rows[items.length][limit];
  let space = rows[items.length].indexOf(total);
  const names = [];
  for (let count = items.length; count > 0; count -= 1) {
    if (rows[count][space] !== rows[count - 1][space]) {
      const { name, cm } = items[count - 1];
      names.push(name);
      space -= cm;
    }
  }
  return { total, names: names.reverse() };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
