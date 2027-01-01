// Wrong: cuts the last thing and counts a part of its price.
// Fails: returns the best sum for tables of different lengths
// Fails: can leave out the thing that brings the most euros for each centimeter
// Fails: can use the table up to the last centimeter
// Fails: can leave a part of the table free
// Fails: counts things that need 0 cm
// Fails: leaves out a thing that is longer than the table and uses the others
// Fails: returns 0 when nothing fits
// Fails: can use both of two equal things
// Fails: finds the best sum for 24 small examples
// Fails: are right again when something was changed between two calls
// Fails: bestTotal is right for up to 40 things, in time
function bestTotal(items, limit) {
  let free = limit;
  let total = 0;
  for (const { cm, price } of [...items].sort((a, b) => b.price * a.cm - a.price * b.cm)) {
    const part = cm <= free ? 1 : free / cm;
    total += price * part;
    free -= cm * part;
  }
  return total;
}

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
  const names = [];
  for (let count = items.length; count > 0; count -= 1) {
    // The number is not the one from the row above, so this thing is on the table.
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
