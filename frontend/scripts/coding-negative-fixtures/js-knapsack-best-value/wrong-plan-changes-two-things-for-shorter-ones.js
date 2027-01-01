// Wrong: begins with any best plan and changes up to two things for up to two shorter ones with the same price.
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
  const rows = [new Array(limit + 1).fill(0)];
  for (const { cm, price } of items) {
    const above = rows[rows.length - 1];
    rows.push(above.map((without, space) => (space < cm ? without : Math.max(without, above[space - cm] + price))));
  }
  const chosen = new Set();
  let space = limit;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (rows[index + 1][space] !== rows[index][space]) {
      chosen.add(index);
      space -= items[index].cm;
    }
  }
  const groups = (list) => list.flatMap((first, at) => [[first], ...list.slice(at + 1).map((second) => [first, second])]);
  const add = (group, key) => group.reduce((sum, index) => sum + items[index][key], 0);
  const findChange = () => {
    const all = [...items.keys()];
    for (const out of groups(all.filter((index) => chosen.has(index)))) {
      for (const next of groups(all.filter((index) => !chosen.has(index)))) {
        if (add(out, 'price') === add(next, 'price') && add(next, 'cm') < add(out, 'cm')) return { out, next };
      }
    }
    return null;
  };
  for (let change = findChange(); change; change = findChange()) {
    change.out.forEach((index) => chosen.delete(index));
    change.next.forEach((index) => chosen.add(index));
  }
  return { total: rows[items.length][limit], names: items.filter((_, index) => chosen.has(index)).map((item) => item.name) };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
