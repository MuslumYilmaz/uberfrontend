// Wrong: looks at all earlier days again for every day
// Fails: daysToPlay answers within a second for 200,000 days
// Fails: daysToPlay answers within half a second when rest is 40,000
// The table `lowest` for the first example. A row is the stop on the left, a column the stop on the right.
//            School   Museum   Airport
// Harbour        30      100       280
// Market                  60       220
// School                           120
function closingOrder(stops) {
  // lowest[left][right]: the lowest sum for all stops between these two, while both of them are open
  const lowest = stops.map(() => stops.map(() => 0));
  // closesLast[left][right]: which stop between these two closes last
  const closesLast = stops.map(() => stops.map(() => 0));
  for (let length = 2; length < stops.length; length += 1) {
    for (let left = 0; left + length < stops.length; left += 1) {
      const right = left + length;
      const distance = stops[right].km - stops[left].km;
      lowest[left][right] = Infinity;
      for (let last = left + 1; last < right; last += 1) {
        const sum = lowest[left][last] + lowest[last][right] + stops[last].passengers * distance;
        if (sum < lowest[left][right]) {
          lowest[left][right] = sum;
          closesLast[left][right] = last;
        }
      }
    }
  }

  const order = [];
  const addPiece = (left, right) => {
    if (right - left < 2) return; // no stop between them
    const last = closesLast[left][right];
    addPiece(left, last);
    addPiece(last, right);
    order.push(stops[last].name);
  };
  addPiece(0, stops.length - 1);
  return order;
}

function daysToPlay(coins, rest) {
  const plans = [{ sum: 0, count: 0, day: 0, before: null }];
  const better = (a, b) => a.sum > b.sum || (a.sum === b.sum && a.count < b.count);
  let best = plans[0];
  for (let day = 1; day <= coins.length; day += 1) {
    let before = plans[0];
    for (let other = 1; other < day - rest; other += 1) if (better(plans[other], before)) before = plans[other];
    plans.push({ sum: before.sum + coins[day - 1], count: before.count + 1, day, before });
    if (better(plans[day], best)) best = plans[day];
  }
  const days = [];
  for (let plan = best; plan.day; plan = plan.before) days.unshift(plan.day);
  return days;
}

const city = { closingOrder, daysToPlay };
export default city;
