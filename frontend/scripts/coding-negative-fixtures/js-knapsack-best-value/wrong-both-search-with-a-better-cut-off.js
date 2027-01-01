// Wrong: tries every group and gives up only when the rest could not win even if things could be cut into parts.
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const order = [...items.keys()].sort((a, b) => items[b].price * items[a].cm - items[a].price * items[b].cm);
  const atMost = (place, free) => {
    let sum = 0;
    for (const index of order.slice(place)) {
      const { cm, price } = items[index];
      if (cm > free) return sum + (price * free) / cm;
      free -= cm;
      sum += price;
    }
    return sum;
  };
  let best = { total: 0, cm: 0, chosen: [] };
  const search = (place, cm, total, chosen) => {
    if (total > best.total || (total === best.total && cm < best.cm)) best = { total, cm, chosen };
    if (place === order.length || total + atMost(place, limit - cm) < best.total) return;
    const index = order[place];
    if (cm + items[index].cm <= limit) search(place + 1, cm + items[index].cm, total + items[index].price, [...chosen, index]);
    search(place + 1, cm, total, chosen);
  };
  search(0, 0, 0, []);
  return { total: best.total, names: items.filter((_, index) => best.chosen.includes(index)).map((item) => item.name) };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
