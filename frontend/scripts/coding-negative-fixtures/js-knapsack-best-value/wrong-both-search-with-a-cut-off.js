// Wrong: tries every group and gives up only when all prices that are left cannot bring a better sum.
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  const left = new Array(items.length + 1).fill(0);
  for (let index = items.length - 1; index >= 0; index -= 1) left[index] = left[index + 1] + items[index].price;
  let best = { total: 0, cm: 0, names: [] };
  const search = (index, cm, total, names) => {
    if (total > best.total || (total === best.total && cm < best.cm)) best = { total, cm, names };
    if (index === items.length || total + left[index] < best.total) return;
    const item = items[index];
    if (cm + item.cm <= limit) search(index + 1, cm + item.cm, total + item.price, [...names, item.name]);
    search(index + 1, cm, total, names);
  };
  search(0, 0, 0, []);
  return { total: best.total, names: best.names };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
