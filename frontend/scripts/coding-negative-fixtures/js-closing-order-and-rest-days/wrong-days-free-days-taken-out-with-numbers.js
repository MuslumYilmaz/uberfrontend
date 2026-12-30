// Wrong: takes the days that bring nothing out of the list, and counts the rest only in the other days
// Fails: does not play on a day that costs something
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
  const good = coins.flatMap((amount, i) => (amount > 0 ? [[i + 1, amount]] : []));
  const best = [0];
  for (let i = 1; i <= good.length; i += 1) best[i] = Math.max(best[i - 1], best[Math.max(0, i - 1 - rest)] + good[i - 1][1]);
  const days = [];
  for (let i = good.length; i > 0;) {
    if (best[i] === best[i - 1]) i -= 1;
    else {
      days.push(good[i - 1][0]);
      i -= 1 + rest;
    }
  }
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
