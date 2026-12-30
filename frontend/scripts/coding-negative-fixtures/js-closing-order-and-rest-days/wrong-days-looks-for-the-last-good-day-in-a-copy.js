// Wrong: is only too slow: looks for the last day that brought coins in a new copy of the list, for every day that costs something
// Fails: daysToPlay answers within a second for 200,000 days
function closingOrder(stops) {
  const n = stops.length;
  const sum = stops.map(() => Array(n).fill(0));
  const pick = stops.map(() => Array(n).fill(0));
  for (let len = 2; len < n; len += 1) {
    for (let l = 0; l + len < n; l += 1) {
      const r = l + len;
      sum[l][r] = Infinity;
      for (let k = l + 1; k < r; k += 1) {
        const total = sum[l][k] + sum[k][r] + stops[k].passengers * (stops[r].km - stops[l].km);
        if (total < sum[l][r]) {
          sum[l][r] = total;
          pick[l][r] = k;
        }
      }
    }
  }
  const order = [];
  const add = (l, r) => {
    if (r - l < 2) return;
    const k = pick[l][r];
    add(l, k);
    add(k, r);
    order.push(stops[k].name);
  };
  add(0, n - 1);
  return order;
}

function daysToPlay(coins, rest) {
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    if (coins[day - 1] <= 0) {
      const back = coins.slice(0, day).reverse().findIndex((amount) => amount > 0);
      best[day] = back === -1 ? 0 : best[day - back];
    } else {
      best[day] = Math.max(best[day - 1], best[Math.max(0, day - 1 - rest)] + coins[day - 1]);
    }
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
  return days.reverse();
}

export default { closingOrder, daysToPlay };
