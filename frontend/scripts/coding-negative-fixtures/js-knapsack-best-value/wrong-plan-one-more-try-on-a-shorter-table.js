// Wrong: tries only once whether a shorter table brings the same sum.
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
  const planFor = (length) => {
    const rows = [new Array(length + 1).fill(0)];
    for (const { cm, price } of items) {
      const above = rows[rows.length - 1];
      rows.push(above.map((without, space) => (space < cm ? without : Math.max(without, above[space - cm] + price))));
    }
    let space = length;
    const names = [];
    for (let count = items.length; count > 0; count -= 1) {
      if (rows[count][space] !== rows[count - 1][space]) {
        names.unshift(items[count - 1].name);
        space -= items[count - 1].cm;
      }
    }
    return { total: rows[items.length][length], cm: length - space, names };
  };
  let plan = planFor(limit);
  if (plan.cm > 0) {
    const shorter = planFor(plan.cm - 1);
    if (shorter.total === plan.total) plan = shorter;
  }
  return { total: plan.total, names: plan.names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
