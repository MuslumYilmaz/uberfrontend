// Wrong: tries three orders and takes the best of the three results.
// Fails: returns the best sum for tables of different lengths
// Fails: finds the best sum for 24 small examples
// Fails: returns the best sum and the names for it
// Fails: takes different things with the same name for different things
// Fails: finds a best plan for 24 small examples
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const orders = [
    (a, b) => b.price - a.price,
    (a, b) => b.price * a.cm - a.price * b.cm || b.price - a.price,
    (a, b) => a.cm - b.cm || b.price - a.price,
  ];
  let best = { total: 0, cm: 0, names: [] };
  for (const order of orders) {
    const chosen = new Set();
    let cm = 0;
    let total = 0;
    for (const item of [...items].sort(order)) {
      if (cm + item.cm > limit) continue;
      chosen.add(item);
      cm += item.cm;
      total += item.price;
    }
    if (total > best.total || (total === best.total && cm < best.cm)) {
      best = { total, cm, names: items.filter((item) => chosen.has(item)).map((item) => item.name) };
    }
  }
  return { total: best.total, names: best.names };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
