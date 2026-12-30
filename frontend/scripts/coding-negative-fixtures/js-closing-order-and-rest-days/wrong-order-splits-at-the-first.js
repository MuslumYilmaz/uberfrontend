// Wrong: asks which stop closes first and adds the sums of its two sides, as if they had nothing to do with each other
// Fails: finds the lowest sum for two stops between the ends
// Fails: finds the lowest sum for three stops between the ends
// Fails: works when the busiest stop must not close first
// Fails: works when the stop with the fewest passengers must not close first
// Fails: works when the stop with the nearest neighbours must not close first
// Fails: works when the stop with the cheapest week must not close first
// Fails: does not count the passengers of the two ends
// Fails: works when stops have no passengers
// Fails: works when stops have the same place
// Fails: works with any names
// Fails: finds the lowest sum for five stops between the ends
// Fails: works when the lowest sum is several billion euros
// Fails: works for one line after the other
// Fails: agrees with trying every order for 200 short lines
// Fails: closingOrder answers within half a second for 40 stops
function closingOrder(stops) {
  const n = stops.length;
  const lowest = stops.map(() => Array(n).fill(0));
  const split = stops.map(() => Array(n).fill(0));
  for (let length = 2; length < n; length += 1) {
    for (let left = 0; left + length < n; left += 1) {
      const right = left + length;
      let best = Infinity;
      for (let k = left + 1; k < right; k += 1) {
        const sum = lowest[left][k] + lowest[k][right] + stops[k].passengers * (stops[k + 1].km - stops[k - 1].km);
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
    order.push(stops[k].name);
    add(left, k);
    add(k, right);
  };
  add(0, n - 1);
  return order;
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
