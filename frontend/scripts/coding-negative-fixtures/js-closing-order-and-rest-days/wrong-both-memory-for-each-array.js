// Wrong: remembers a result for each array, also when somebody has changed the array since then
// Fails: works for one line after the other
// Fails: works for one list after the other
const orders = new WeakMap();
const plans = new WeakMap();

function solveOrder(stops) {
  const n = stops.length;
  const sum = stops.map(() => Array(n).fill(0));
  const order = stops.map(() => Array(n).fill(null));
  for (let len = 2; len < n; len += 1) {
    for (let l = 0; l + len < n; l += 1) {
      const r = l + len;
      sum[l][r] = Infinity;
      for (let k = l + 1; k < r; k += 1) {
        const total = sum[l][k] + sum[k][r] + stops[k].passengers * (stops[r].km - stops[l].km);
        if (total < sum[l][r]) {
          sum[l][r] = total;
          order[l][r] = [...(order[l][k] || []), ...(order[k][r] || []), stops[k].name];
        }
      }
    }
  }
  return order[0][n - 1] || [];
}

function closingOrder(stops) {
  if (!orders.has(stops)) orders.set(stops, solveOrder(stops));
  return orders.get(stops).slice();
}

function daysToPlay(coins, rest) {
  if (!plans.has(coins)) plans.set(coins, new Map());
  const known = plans.get(coins);
  if (!known.has(rest)) {
    const best = [0];
    for (let day = 1; day <= coins.length; day += 1) {
      best[day] = Math.max(best[day - 1], best[Math.max(0, day - 1 - rest)] + coins[day - 1]);
    }
    const days = [];
    for (let day = coins.length; day > 0; ) {
      if (best[day] === best[day - 1]) {
        day -= 1;
      } else {
        days.push(day);
        day -= rest + 1;
      }
    }
    known.set(rest, days.reverse());
  }
  return known.get(rest).slice();
}

export default { closingOrder, daysToPlay };
