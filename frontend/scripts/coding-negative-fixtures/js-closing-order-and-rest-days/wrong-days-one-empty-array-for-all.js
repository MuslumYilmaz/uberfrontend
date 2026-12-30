// Wrong: gives one shared empty array back whenever no day brings coins
// Fails: works for one list after the other
const NO_DAYS = [];

function closingOrder(stops) {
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

function daysToPlay(coins, rest) {
  if (coins.length === 0) return [];
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    best[day] = Math.max(best[day - 1], best[Math.max(0, day - 1 - rest)] + coins[day - 1]);
  }
  if (best[coins.length] === 0) return NO_DAYS;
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
