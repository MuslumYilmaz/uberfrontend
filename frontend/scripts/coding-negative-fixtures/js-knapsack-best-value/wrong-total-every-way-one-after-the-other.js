// Wrong: tries every way to take and leave the things.
// Fails: bestTotal is right for up to 40 things, in time
function bestTotal(items, limit) {
  const choose = (index, free) => {
    if (index === items.length) return 0;
    const { cm, price } = items[index];
    const leave = choose(index + 1, free);
    return cm > free ? leave : Math.max(leave, price + choose(index + 1, free - cm));
  };
  return choose(0, limit);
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
