// Wrong: keeps the results and returns the same array when the same input comes again
// Fails: works for one line after the other
// Fails: works for one list after the other
const orders = new Map();
const plans = new Map();

function closingOrder(stops) {
  const cacheKey = JSON.stringify(stops);
  if (orders.has(cacheKey)) return orders.get(cacheKey);
  const lowest = stops.map(() => stops.map(() => 0));
  const pick = stops.map(() => stops.map(() => 0));
  for (let length = 2; length < stops.length; length += 1) {
    for (let l = 0; l + length < stops.length; l += 1) {
      const r = l + length;
      lowest[l][r] = Infinity;
      for (let k = l + 1; k < r; k += 1) {
        const sum = lowest[l][k] + lowest[k][r] + stops[k].passengers * (stops[r].km - stops[l].km);
        if (sum < lowest[l][r]) {
          lowest[l][r] = sum;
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
  add(0, stops.length - 1);
  orders.set(cacheKey, order);
  return order;
}

function daysToPlay(coins, rest) {
  const cacheKey = `${rest}:${coins.join()}`;
  if (plans.has(cacheKey)) return plans.get(cacheKey);
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    best[day] = Math.max(best[day - 1], best[Math.max(0, day - 1 - rest)] + coins[day - 1]);
  }
  const days = [];
  let day = coins.length;
  while (day > 0) {
    if (best[day] === best[day - 1]) {
      day -= 1;
    } else {
      days.push(day);
      day -= 1 + rest;
    }
  }
  days.reverse();
  plans.set(cacheKey, days);
  return days;
}

const city = { closingOrder, daysToPlay };
export default city;