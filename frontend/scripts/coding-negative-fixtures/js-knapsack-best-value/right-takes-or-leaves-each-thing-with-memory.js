// Right: calls itself for the rest of the list and remembers each result under a text with a gap in it.
function bestPlan(items, limit) {
  const known = new Map();
  const choose = (index, free) => {
    if (index === items.length) return { total: 0, cm: 0, names: [] };
    const key = `${index}, ${free}`;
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
  return { names, total };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
