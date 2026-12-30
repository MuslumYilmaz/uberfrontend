// Wrong: remembers an order under the stops between the two ends, and leaves the ends out
// Fails: works for one line after the other
const cache = new Map();

function solveOrder(stops) {
  const n = stops.length;
  const lowest = stops.map(() => Array(n).fill(0));
  const split = stops.map(() => Array(n).fill(0));
  for (let length = 2; length < n; length += 1) {
    for (let left = 0; left + length < n; left += 1) {
      const right = left + length;
      lowest[left][right] = Infinity;
      for (let k = left + 1; k < right; k += 1) {
        const sum = lowest[left][k] + lowest[k][right] + stops[k].passengers * (stops[right].km - stops[left].km);
        if (sum < lowest[left][right]) {
          lowest[left][right] = sum;
          split[left][right] = k;
        }
      }
    }
  }
  const order = [];
  const add = (left, right) => {
    if (right - left < 2) return;
    const k = split[left][right];
    add(left, k);
    add(k, right);
    order.push(stops[k].name);
  };
  add(0, n - 1);
  return order;
}

function closingOrder(stops) {
  // Only the stops that can close go into the key.
  const key = JSON.stringify(stops.slice(1, -1).map((s) => [s.name, s.km, s.passengers]));
  if (!cache.has(key)) cache.set(key, solveOrder(stops));
  return [...cache.get(key)];
}

function daysToPlay(coins, rest) {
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
      day -= 1 + rest;
    }
  }
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
