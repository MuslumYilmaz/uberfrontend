// Wrong: searches for 50 ms and returns the best sum so far.
// Fails: bestTotal is right for up to 40 things, in time
function bestTotal(items, limit) {
  const list = [...items].sort((a, b) => b.price * a.cm - a.price * b.cm);
  const end = performance.now() + 50;
  let best = 0;
  const search = (index, free, sum) => {
    best = Math.max(best, sum);
    if (index === list.length || performance.now() > end) return;
    if (list[index].cm <= free) search(index + 1, free - list[index].cm, sum + list[index].price);
    search(index + 1, free, sum);
  };
  search(0, limit, 0);
  return best;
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
