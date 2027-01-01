// Right: turns the table around: for each sum of prices, it keeps the least space that brings exactly this sum.
function bestTotal(items, limit) {
  const all = items.reduce((sum, { price }) => sum + price, 0);
  const least = new Array(all + 1).fill(Infinity);
  least[0] = 0;
  for (const { cm, price } of items) {
    for (let sum = all; sum >= price; sum -= 1) least[sum] = Math.min(least[sum], least[sum - price] + cm);
  }
  return least.findLastIndex((space) => space <= limit);
}

function bestPlan(items, limit) {
  const all = items.reduce((sum, { price }) => sum + price, 0);
  let row = [0, ...new Array(all).fill(Infinity)];
  const rows = [row];
  for (const { cm, price } of items) {
    row = row.map((space, sum) => (sum < price ? space : Math.min(space, rows[rows.length - 1][sum - price] + cm)));
    rows.push(row);
  }
  const total = row.findLastIndex((space) => space <= limit);
  let sum = total;
  const names = [];
  for (let count = items.length; count > 0; count -= 1) {
    if (rows[count][sum] === rows[count - 1][sum]) continue;
    names.unshift(items[count - 1].name);
    sum -= items[count - 1].price;
  }
  return { total, names };
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
