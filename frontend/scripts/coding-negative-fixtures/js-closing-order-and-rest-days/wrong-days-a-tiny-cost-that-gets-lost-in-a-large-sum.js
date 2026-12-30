// Wrong: a day costs a tiny part of a coin, and next to the largest sums this part is rounded away
// Fails: works when the days bring billions of coins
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
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    if (coins[day - 1] <= 0) {
      best[day] = best[day - 1];
      continue;
    }
    const before = Math.max(0, day - 1 - rest);
    best[day] = Math.max(best[day - 1], best[before] + coins[day - 1] - 3e-6);
  }
  const result = [];
  let day = coins.length;
  while (day > 0) {
    if (coins[day - 1] <= 0 || best[day] !== best[Math.max(0, day - 1 - rest)] + coins[day - 1] - 3e-6) {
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
