// Wrong: The search gives up after 200,000 steps, so its best plan so far may not be the best one.
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time

const MAX_STEPS = 200000;

function search(list, limit, useFraction) {
  const rest = new Array(list.length + 1).fill(0);
  for (let i = list.length - 1; i >= 0; i -= 1) rest[i] = rest[i + 1] + list[i].price;

  const bound = (start, space, total) => {
    if (!useFraction) return total + rest[start];
    for (let i = start; i < list.length; i += 1) {
      const { cm, price } = list[i];
      if (cm > space) return total + (price * space) / cm;
      space -= cm;
      total += price;
    }
    return total;
  };

  let best = { total: 0, cm: 0, picked: [] };
  let steps = 0;
  const picked = [];
  const visit = (i, cm, total) => {
    steps += 1;
    if (steps > MAX_STEPS) return;
    if (total > best.total || (total === best.total && cm < best.cm)) {
      best = { total, cm, picked: [...picked] };
    }
    if (i === list.length || bound(i, limit - cm, total) < best.total) return;
    const thing = list[i];
    if (cm + thing.cm <= limit) {
      picked.push(thing.index);
      visit(i + 1, cm + thing.cm, total + thing.price);
      picked.pop();
    }
    visit(i + 1, cm, total);
  };
  visit(0, 0, 0);
  return best;
}

function bestPlan(items, limit) {
  const list = items.map(({ cm, price }, index) => ({ cm, price, index }));
  const byRatio = search([...list].sort((a, b) => b.price * a.cm - a.price * b.cm), limit, true);
  const bySize = search([...list].sort((a, b) => b.cm - a.cm), limit, false);
  const better = bySize.total > byRatio.total || (bySize.total === byRatio.total && bySize.cm < byRatio.cm);
  const { total, picked } = better ? bySize : byRatio;
  return { total, names: picked.sort((a, b) => a - b).map((index) => items[index].name) };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
