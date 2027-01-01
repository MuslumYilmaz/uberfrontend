// Wrong: takes the plan with the fewest things when the sums are equal.
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: finds a best plan for 24 small examples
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
  const known = new Map();
  const choose = (index, free) => {
    if (index === items.length) return { total: 0, cm: 0, names: [] };
    const key = index * 501 + free;
    if (!known.has(key)) known.set(key, compare(index, free));
    return known.get(key);
  };
  const compare = (index, free) => {
    const leave = choose(index + 1, free);
    const { name, cm, price } = items[index];
    if (cm > free) return leave;
    const rest = choose(index + 1, free - cm);
    const take = { total: rest.total + price, cm: rest.cm + cm, names: [name, ...rest.names] };
    return take.total > leave.total || (take.total === leave.total && take.names.length < leave.names.length) ? take : leave;
  };
  const { total, names } = choose(0, limit);
  return { total, names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
