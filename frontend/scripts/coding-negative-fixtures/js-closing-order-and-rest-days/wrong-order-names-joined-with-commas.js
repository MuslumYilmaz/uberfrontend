// Wrong: collects the names in one text with commas, so a name with a comma becomes two
// Fails: works with any names
function closingOrder(stops) {
  const memo = new Map();
  const plan = (l, r) => {
    if (r - l < 2) return { sum: 0, text: '' };
    const key = `${l}-${r}`;
    if (memo.has(key)) return memo.get(key);
    let best = null;
    for (let k = l + 1; k < r; k += 1) {
      const a = plan(l, k);
      const b = plan(k, r);
      const sum = a.sum + b.sum + stops[k].passengers * (stops[r].km - stops[l].km);
      if (best === null || sum < best.sum) best = { sum, text: `${a.text}${b.text}${stops[k].name},` };
    }
    memo.set(key, best);
    return best;
  };
  return plan(0, stops.length - 1).text.split(',').slice(0, -1);
}

function daysToPlay(coins, rest) {
  const best = [0];
  for (let day = 1; day <= coins.length; day += 1) {
    best[day] = Math.max(best[day - 1], best[Math.max(0, day - 1 - rest)] + coins[day - 1]);
  }
  const days = [];
  let day = coins.length;
  while (day > 0) {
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