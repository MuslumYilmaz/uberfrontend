// Wrong: keeps its table between two calls
// Fails: leaves enough days without playing
// Fails: plays on every day that brings coins when rest is 0
// Fails: works when the best days have different distances
// Fails: works when the day with the most coins has to stay free
// Fails: works when the first day has to stay free
// Fails: does not play on a day that costs something
// Fails: counts every day without playing as a day of rest
// Fails: takes the fewest days when several plans bring the same sum
// Fails: returns an empty array when no day brings coins
// Fails: works when rest is longer than the list
// Fails: works when the days bring billions of coins
// Fails: plays for 1 coin after 20 days with 1,000,000 coins
// Fails: works for one list after the other
// Fails: agrees with trying every plan for 500 short lists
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

const table = [0];
function daysToPlay(coins, rest) {
  for (let day = 1; day <= coins.length; day += 1) {
    if (table[day] !== undefined) continue;
    table[day] = Math.max(table[day - 1], table[Math.max(0, day - 1 - rest)] + coins[day - 1]);
  }
  const days = [];
  for (let day = coins.length; day > 0;) {
    if (table[day] === table[day - 1]) day -= 1;
    else {
      days.push(day);
      day -= 1 + rest;
    }
  }
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
