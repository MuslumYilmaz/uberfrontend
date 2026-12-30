// Wrong: takes the days with the most coins first
// Fails: leaves enough days without playing
// Fails: works when the best days have different distances
// Fails: works when the day with the most coins has to stay free
// Fails: works when the first day has to stay free
// Fails: counts every day without playing as a day of rest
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
  const days = [];
  const sorted = coins.map((amount, i) => [amount, i + 1]).filter(([amount]) => amount > 0).sort((a, b) => b[0] - a[0]);
  for (const [, day] of sorted) {
    if (days.some((other) => Math.abs(other - day) <= rest)) continue;
    days.push(day);
  }
  return days.sort((a, b) => a - b);
}

const city = { closingOrder, daysToPlay };
export default city;
