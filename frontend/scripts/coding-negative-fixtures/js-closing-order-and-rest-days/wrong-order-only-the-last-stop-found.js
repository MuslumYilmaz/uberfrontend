// Wrong: finds the stop that closes last on the whole line, and leaves all others in their order on the line
// Fails: finds the lowest sum for three stops between the ends
// Fails: works when the stop with the fewest passengers must not close first
// Fails: works when the stop with the nearest neighbours must not close first
// Fails: finds the lowest sum for five stops between the ends
// Fails: works when the lowest sum is several billion euros
// Fails: agrees with trying every order for 200 short lines
// Fails: closingOrder answers within half a second for 40 stops
function closingOrder(stops) {
  const n = stops.length;
  const lowest = stops.map(() => Array(n).fill(0));
  const split = stops.map(() => Array(n).fill(0));
  for (let length = 2; length < n; length += 1) {
    for (let left = 0; left + length < n; left += 1) {
      const right = left + length;
      const distance = stops[right].km - stops[left].km;
      let best = Infinity;
      for (let k = left + 1; k < right; k += 1) {
        const sum = lowest[left][k] + lowest[k][right] + stops[k].passengers * distance;
        if (sum < best) {
          best = sum;
          split[left][right] = k;
        }
      }
      lowest[left][right] = best;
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
  if (n < 3) return [];
  const k = split[0][n - 1];
  return [...stops.slice(1, -1).filter((stop, i) => i + 1 !== k), stops[k]].map((stop) => stop.name);
}

function daysToPlay(coins, rest) {
  // best[day]: the largest sum for the days from 1 to day. best[0] is 0: a plan without any day.
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    const before = Math.max(0, day - 1 - rest); // the last day that leaves enough rest
    best[day] = Math.max(best[day - 1], best[before] + coins[day - 1]);
  }

  const days = [];
  let day = coins.length;
  while (day > 0) {
    if (best[day] === best[day - 1]) {
      day -= 1; // the sum is the same without this day, so it stays free
    } else {
      days.push(day);
      day -= 1 + rest;
    }
  }
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
