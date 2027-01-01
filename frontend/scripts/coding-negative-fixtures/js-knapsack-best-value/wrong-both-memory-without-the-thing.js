// Wrong: remembers one result for each free space, whatever things are left.
// Fails: finds the best sum for 24 small examples
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: takes different things with the same name for different things
// Fails: finds a best plan for 24 small examples
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const known = new Map();
  const choose = (index, free) => {
    if (index === items.length) return { total: 0, cm: 0, names: [] };
    const key = free;
    if (known.has(key)) return known.get(key);
    const { name, cm, price } = items[index];
    let best = choose(index + 1, free);
    if (cm <= free) {
      const rest = choose(index + 1, free - cm);
      const take = { total: rest.total + price, cm: rest.cm + cm, names: [name, ...rest.names] };
      if (take.total > best.total || (take.total === best.total && take.cm < best.cm)) best = take;
    }
    known.set(key, best);
    return best;
  };
  const { total, names } = choose(0, limit);
  return { total, names };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
