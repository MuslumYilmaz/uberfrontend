// Wrong: tries every group of things as the bits of a number.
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
  let best = { total: 0, cm: 0, group: 0 };
  for (let group = 1; group < 2 ** items.length; group += 1) {
    let cm = 0;
    let total = 0;
    for (let index = 0; index < items.length; index += 1) {
      if (group & (2 ** index)) {
        cm += items[index].cm;
        total += items[index].price;
      }
    }
    if (cm <= limit && (total > best.total || (total === best.total && cm < best.cm))) best = { total, cm, group };
  }
  return { total: best.total, names: items.filter((_, index) => best.group & (2 ** index)).map((item) => item.name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
