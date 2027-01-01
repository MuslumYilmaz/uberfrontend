// Wrong: starts with a greedy plan and changes one thing for another while this helps.
// Fails: returns the best sum for tables of different lengths
// Fails: can use both of two equal things
// Fails: finds the best sum for 24 small examples
// Fails: returns the best sum and the names for it
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: takes different things with the same name for different things
// Fails: finds a best plan for 24 small examples
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const chosen = new Set();
  const sum = (key) => [...chosen].reduce((all, item) => all + item[key], 0);
  for (const item of [...items].sort((a, b) => b.price * a.cm - a.price * b.cm)) {
    if (sum('cm') + item.cm <= limit) chosen.add(item);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const out of [...chosen]) {
      for (const item of items) {
        const fits = sum('cm') - out.cm + item.cm <= limit;
        const helps = item.price > out.price || (item.price === out.price && item.cm < out.cm);
        if (chosen.has(out) && !chosen.has(item) && fits && helps) {
          chosen.delete(out);
          chosen.add(item);
          changed = true;
        }
      }
    }
  }
  return { total: sum('price'), names: items.filter((item) => chosen.has(item)).map((item) => item.name) };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
