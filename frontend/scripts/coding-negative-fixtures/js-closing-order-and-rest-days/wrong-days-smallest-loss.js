// Wrong: plays on at least one day, also when every day costs something
// Fails: returns an empty array when no day brings coins
// Fails: agrees with trying every plan for 500 short lists
// Fails: daysToPlay answers within a second for 200,000 days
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
  const most = Math.max(...coins.slice(0, 50000), ...coins.slice(50000));
  if (coins.length && most <= 0) return [coins.indexOf(most) + 1];
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    const before = Math.max(0, day - 1 - rest);
    best[day] = Math.max(best[day - 1], best[before] + coins[day - 1]);
  }
  const result = [];
  let day = coins.length;
  while (day > 0) {
    if (best[day] === best[day - 1]) {
      day -= 1;
    } else {
      result.push(day);
      day -= 1 + rest;
    }
  }
  return result.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
