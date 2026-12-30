// Wrong: uses the kilometres of both ends as the key of a piece, so pieces with equal places share one key
// Fails: agrees with trying every order for 200 short lines
// Fails: closingOrder answers within half a second for 40 stops
// Fails: closingOrder answers within half a second when no stop has passengers
function closingOrder(stops) {
  const sums = {};
  const choice = {};
  const lowest = (left, right) => {
    if (right - left < 2) return 0;
    const key = `${stops[left].km}-${stops[right].km}`;
    if (sums[key] !== undefined) return sums[key];
    let best = Infinity;
    for (let k = left + 1; k < right; k += 1) {
      const sum = lowest(left, k) + lowest(k, right) + stops[k].passengers * (stops[right].km - stops[left].km);
      if (sum < best) {
        best = sum;
        choice[key] = k;
      }
    }
    sums[key] = best;
    return best;
  };
  lowest(0, stops.length - 1);
  const order = [];
  const add = (left, right) => {
    if (right - left < 2) return;
    const k = choice[`${stops[left].km}-${stops[right].km}`];
    add(left, k);
    add(k, right);
    order.push(stops[k].name);
  };
  add(0, stops.length - 1);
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
