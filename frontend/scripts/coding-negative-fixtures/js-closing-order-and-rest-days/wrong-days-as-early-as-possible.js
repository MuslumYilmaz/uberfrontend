// Wrong: plays on every day that brings coins, as soon as the rest is over
// Fails: leaves enough days without playing
// Fails: works when the best days have different distances
// Fails: works when the day with the most coins has to stay free
// Fails: works when the first day has to stay free
// Fails: takes the fewest days when several plans bring the same sum
// Fails: works when rest is longer than the list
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
  const days = [];
  let next = 1;
  coins.forEach((amount, i) => {
    if (amount > 0 && i + 1 >= next) {
      days.push(i + 1);
      next = i + 2 + rest;
    }
  });
  return days;
}

const city = { closingOrder, daysToPlay };
export default city;
