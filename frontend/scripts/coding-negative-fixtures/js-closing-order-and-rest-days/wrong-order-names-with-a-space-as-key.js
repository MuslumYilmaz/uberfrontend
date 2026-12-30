// Wrong: remembers a piece of the line under both names with a space between them, so two pieces can have the same key
// Fails: works with any names
function closingOrder(stops) {
  const plans = new Map();
  const planFor = (left, right) => {
    if (right - left < 2) return { sum: 0, order: [] };
    const key = `${stops[left].name} ${stops[right].name}`;
    if (plans.has(key)) return plans.get(key);
    let best = { sum: Infinity, order: [] };
    for (let k = left + 1; k < right; k += 1) {
      const a = planFor(left, k);
      const b = planFor(k, right);
      const sum = a.sum + b.sum + stops[k].passengers * (stops[right].km - stops[left].km);
      if (sum < best.sum) best = { sum, order: [...a.order, ...b.order, stops[k].name] };
    }
    plans.set(key, best);
    return best;
  };
  return planFor(0, stops.length - 1).order;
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
