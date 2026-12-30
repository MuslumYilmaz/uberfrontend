// Wrong: looks for the day of playing before this one only a few days back
// Fails: plays on every day that brings coins when rest is 0
// Fails: does not play on a day that costs something
// Fails: agrees with trying every plan for 500 short lists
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
  // plan[day]: the best plan that plays on this day last
  const plan = [];
  let best = { sum: 0, count: 0, day: 0, before: null };
  const none = best;
  for (let day = 1; day <= coins.length; day += 1) {
    let before = none;
    for (let other = Math.max(1, day - 2 * rest - 2); other < day - rest; other += 1) {
      const p = plan[other];
      if (p.sum > before.sum || (p.sum === before.sum && p.count < before.count)) before = p;
    }
    plan[day] = { sum: before.sum + coins[day - 1], count: before.count + 1, day, before };
    if (plan[day].sum > best.sum || (plan[day].sum === best.sum && plan[day].count < best.count)) best = plan[day];
  }
  const days = [];
  for (let p = best; p.day; p = p.before) days.push(p.day);
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
