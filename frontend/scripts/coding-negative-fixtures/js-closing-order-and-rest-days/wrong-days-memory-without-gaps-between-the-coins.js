// Wrong: remembers a plan under one text of all coins, and nothing separates 1 and 23 from 12 and 3
// Fails: works for one list after the other
function closingOrder(stops) {
  const n = stops.length;
  const lowest = stops.map(() => new Array(n).fill(0));
  const pick = stops.map(() => new Array(n).fill(0));
  for (let length = 2; length < n; length += 1) {
    for (let left = 0; left + length < n; left += 1) {
      const right = left + length;
      lowest[left][right] = Infinity;
      for (let k = left + 1; k < right; k += 1) {
        const sum = lowest[left][k] + lowest[k][right] + stops[k].passengers * (stops[right].km - stops[left].km);
        if (sum < lowest[left][right]) {
          lowest[left][right] = sum;
          pick[left][right] = k;
        }
      }
    }
  }
  const order = [];
  const collect = (left, right) => {
    if (right - left < 2) return;
    const k = pick[left][right];
    collect(left, k);
    collect(k, right);
    order.push(stops[k].name);
  };
  collect(0, n - 1);
  return order;
}

const known = new Map();

function daysToPlay(coins, rest) {
  const key = `${coins.join('')}|${rest}`;
  if (known.has(key)) return [...known.get(key)];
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
  days.reverse();
  known.set(key, days);
  return [...days];
}

const city = { closingOrder, daysToPlay };
export default city;
