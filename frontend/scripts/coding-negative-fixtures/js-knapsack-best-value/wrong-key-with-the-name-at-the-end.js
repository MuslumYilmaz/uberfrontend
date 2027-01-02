// Wrong: The memory for earlier results puts the name at the end of each part and a line break between the parts, so a name can look like the next thing.
// Fails: are right again when something was changed between two calls

const cache = new Map();

function solve(items, limit) {
  const key = limit + '#' + items.map(({ name, cm, price }) => `${cm}:${price}:${name}`).join('\n');
  if (cache.has(key)) return cache.get(key);

  const rows = [new Array(limit + 1).fill(0)];
  for (const { cm, price } of items) {
    const above = rows[rows.length - 1];
    rows.push(above.map((without, room) => (
      room < cm ? without : Math.max(without, above[room - cm] + price)
    )));
  }

  const total = rows[items.length][limit];
  let room = rows[items.length].indexOf(total);
  const names = [];
  for (let count = items.length; count > 0; count -= 1) {
    if (rows[count][room] !== rows[count - 1][room]) {
      names.unshift(items[count - 1].name);
      room -= items[count - 1].cm;
    }
  }

  const plan = { total, names };
  cache.set(key, plan);
  return plan;
}

function bestTotal(items, limit) {
  return solve(items, limit).total;
}

function bestPlan(items, limit) {
  const { total, names } = solve(items, limit);
  return { total, names: [...names] };
}

export default { bestTotal, bestPlan };
