// Wrong: uses the names as keys of an object, and an object already knows words like constructor
// Fails: works with any names
function closingOrder(stops) {
  const cache = {};
  const planFor = (left, right) => {
    if (right - left < 2) return { sum: 0, order: [] };
    const from = stops[left].name;
    const to = stops[right].name;
    cache[from] = cache[from] || {};
    if (cache[from][to]) return cache[from][to];
    const distance = stops[right].km - stops[left].km;
    let sum = Infinity;
    let last = left + 1;
    for (let k = left + 1; k < right; k += 1) {
      const total = planFor(left, k).sum + planFor(k, right).sum + stops[k].passengers * distance;
      if (total < sum) {
        sum = total;
        last = k;
      }
    }
    const order = [...planFor(left, last).order, ...planFor(last, right).order, stops[last].name];
    cache[from][to] = { sum, order };
    return cache[from][to];
  };
  return [...planFor(0, stops.length - 1).order];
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
