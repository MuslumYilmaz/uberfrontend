// Wrong: takes the plan with more things when the sums are equal, and looks at the space after that.
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: finds a best plan for 24 small examples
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
  const best = Array.from({ length: limit + 1 }, () => ({ total: 0, cm: 0, names: [] }));
  for (const { name, cm, price } of items) {
    for (let space = limit; space >= cm; space -= 1) {
      const rest = best[space - cm];
      const next = { total: rest.total + price, cm: rest.cm + cm, names: [...rest.names, name] };
      const old = best[space];
      if (next.total > old.total || (next.total === old.total && (next.names.length - old.names.length || old.cm - next.cm) > 0)) best[space] = next;
    }
  }
  const { total, names } = best[limit];
  return { total, names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
