// Wrong: plays at a fixed distance and only looks for the best first day
// Fails: works when the best days have different distances
// Fails: works when the day with the most coins has to stay free
// Fails: does not play on a day that costs something
// Fails: counts every day without playing as a day of rest
// Fails: takes the fewest days when several plans bring the same sum
// Fails: works for one list after the other
// Fails: agrees with trying every plan for 500 short lists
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
  let best = { sum: 0, days: [] };
  for (let first = 0; first <= Math.min(rest, coins.length - 1); first += 1) {
    const days = [];
    let sum = 0;
    for (let i = first; i < coins.length; i += rest + 1) {
      if (coins[i] <= 0) continue;
      days.push(i + 1);
      sum += coins[i];
    }
    if (sum > best.sum) best = { sum, days };
  }
  return best.days;
}

const city = { closingOrder, daysToPlay };
export default city;
