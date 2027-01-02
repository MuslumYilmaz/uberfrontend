// Wrong: remembers one result for each thing, whatever space is left.
// Fails: returns the best sum for tables of different lengths
// Fails: can leave out the most expensive thing
// Fails: can leave out the thing that brings the most euros for each centimeter
// Fails: can use the table up to the last centimeter
// Fails: can leave a part of the table free
// Fails: can use both of two equal things
// Fails: finds the best sum for 24 small examples
// Fails: returns the best sum and the names for it
// Fails: gives the names in the order of the list
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: takes a higher sum also when it needs much more space
// Fails: takes different things with the same name for different things
// Fails: returns every name as it is
// Fails: finds a best plan for 24 small examples
// Fails: are right again when something was changed between two calls
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const known = new Map();
  const choose = (index, free) => {
    if (index === items.length) return { total: 0, cm: 0, names: [] };
    const key = index;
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
