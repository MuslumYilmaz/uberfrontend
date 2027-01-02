// Wrong: keeps the first choice for each number of centimeters, also when a later one brings more.
// Fails: names things that need 0 cm
// Fails: returns every name as it is
// Fails: finds a best plan for 24 small examples
// Fails: bestPlan is right for up to 40 things, in time
function bestTotal(items, limit) {
  // best[space]: the best sum on this many centimeters, with the things so far
  const best = new Array(limit + 1).fill(0);
  for (const { cm, price } of items) {
    // From the long tables to the short ones: best[space - cm] is still without this thing.
    for (let space = limit; space >= cm; space -= 1) {
      best[space] = Math.max(best[space], best[space - cm] + price);
    }
  }
  return best[limit];
}

function bestPlan(items, limit) {
  const choices = new Map([[0, { total: 0, names: [] }]]);
  for (const { name, cm, price } of items) {
    for (const [used, { total, names }] of [...choices]) {
      const space = used + cm;
      if (space <= limit && !choices.has(space)) choices.set(space, { total: total + price, names: [...names, name] });
    }
  }
  let best = { cm: 0, total: 0, names: [] };
  for (const [cm, { total, names }] of choices) {
    if (total > best.total || (total === best.total && cm < best.cm)) best = { cm, total, names };
  }
  return { total: best.total, names: best.names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
