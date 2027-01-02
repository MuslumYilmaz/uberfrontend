// Wrong: collects the names of all calls in one list.
// Fails: returns the best sum and the names for it
// Fails: gives the names in the order of the list
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: takes a higher sum also when it needs much more space
// Fails: names things that need 0 cm
// Fails: returns a total of 0 and no names when nothing fits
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

const names = [];

function bestPlan(items, limit) {
  // rows[count][space]: the best sum on this many centimeters, with the first `count` things
  const rows = [new Array(limit + 1).fill(0)];
  for (const { cm, price } of items) {
    const above = rows[rows.length - 1];
    rows.push(above.map((without, space) => (
      space < cm ? without : Math.max(without, above[space - cm] + price)
    )));
  }

  const total = rows[items.length][limit];
  // The first column with the best sum: with less space, this sum is not possible.
  let space = rows[items.length].indexOf(total);

  // The way back: from the last row up to the first one.
  for (let count = items.length; count > 0; count -= 1) {
    // The number is not the one from the row above, so this thing is on the table.
    if (rows[count][space] !== rows[count - 1][space]) {
      const { name, cm } = items[count - 1];
      names.push(name);
      space -= cm;
    }
  }
  return { total, names: [...names].reverse() };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
