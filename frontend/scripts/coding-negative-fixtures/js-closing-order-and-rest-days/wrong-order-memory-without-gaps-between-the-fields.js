// Wrong: remembers an order under one text of all fields, and nothing separates a kilometre from the passengers
// Fails: works for one line after the other
const cache = new Map();

function closingOrder(stops) {
  const key = stops.map((stop) => `${stop.name}${stop.km}${stop.passengers}`).join(';');
  if (cache.has(key)) return [...cache.get(key)];

  const n = stops.length;
  const cost = stops.map(() => stops.map(() => 0));
  const pick = stops.map(() => stops.map(() => -1));
  for (let length = 2; length < n; length += 1) {
    for (let left = 0; left + length < n; left += 1) {
      const right = left + length;
      cost[left][right] = Infinity;
      for (let mid = left + 1; mid < right; mid += 1) {
        const sum = cost[left][mid] + cost[mid][right] + stops[mid].passengers * (stops[right].km - stops[left].km);
        if (sum < cost[left][right]) {
          cost[left][right] = sum;
          pick[left][right] = mid;
        }
      }
    }
  }
  const order = [];
  const add = (left, right) => {
    const mid = pick[left][right];
    if (mid < 0) return;
    add(left, mid);
    add(mid, right);
    order.push(stops[mid].name);
  };
  add(0, n - 1);
  cache.set(key, order);
  return [...order];
}

function daysToPlay(coins, rest) {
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
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
