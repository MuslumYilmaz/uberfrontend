// Wrong: all rows of the table are the same array.
// Fails: returns the best sum and the names for it
// Fails: gives the names in the order of the list
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: takes a higher sum also when it needs much more space
// Fails: names things that need 0 cm
// Fails: takes different things with the same name for different things
// Fails: returns every name as it is
// Fails: finds a best plan for 24 small examples
// Fails: are right again when something was changed between two calls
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
  const rows = new Array(items.length + 1).fill(new Array(limit + 1).fill(0));
  items.forEach(({ cm, price }, index) => {
    for (let space = limit; space >= cm; space -= 1) {
      rows[index + 1][space] = Math.max(rows[index][space], rows[index][space - cm] + price);
    }
  });
  let space = rows[items.length].indexOf(rows[items.length][limit]);
  const names = [];
  for (let count = items.length; count > 0; count -= 1) {
    if (rows[count][space] !== rows[count - 1][space]) {
      names.push(items[count - 1].name);
      space -= items[count - 1].cm;
    }
  }
  return { total: rows[items.length][limit], names: names.reverse() };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
