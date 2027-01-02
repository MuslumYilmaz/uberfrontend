// Wrong: The memory for earlier results puts line breaks between the things, but a name can have a line break, too.
// Fails: are right again when something was changed between two calls

const plans = new Map();

function solve(items, limit) {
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

function bestPlan(items, limit) {
  const key = limit + '|' + items.map(({ name, cm, price }) => [name, cm, price].join(';')).join('\n');
  if (!plans.has(key)) plans.set(key, solve(items, limit));
  const { total, names } = plans.get(key);
  return { total, names: [...names] };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
