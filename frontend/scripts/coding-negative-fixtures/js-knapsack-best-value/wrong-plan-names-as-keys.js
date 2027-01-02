// Wrong: finds the chosen things again by their names.
// Fails: takes different things with the same name for different things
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
  let choices = [{ cm: 0, total: 0, names: [] }];
  for (const { name, cm, price } of items) {
    const more = choices.filter((c) => c.cm + cm <= limit).map((c) => ({ cm: c.cm + cm, total: c.total + price, names: [...c.names, name] }));
    choices = [...choices, ...more].sort((a, b) => a.cm - b.cm || b.total - a.total);
    let best = -1;
    choices = choices.filter((c) => c.total > best && ((best = c.total), true));
  }
  const last = choices[choices.length - 1];
  const chosen = new Set(last.names);
  return { total: last.total, names: [...chosen] };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
