// Right: takes the last of equally good stops and days, and closes the right side of a piece before the left side
function closingOrder(stops) {
  const memory = new Map();
  const best = (left, right) => {
    if (right - left < 2) return { sum: 0, last: -1 };
    const key = left + ',' + right;
    if (!memory.has(key)) {
      const distance = stops[right].km - stops[left].km;
      let found = { sum: Infinity, last: -1 };
      for (let last = left + 1; last < right; last++) {
        const sum = best(left, last).sum + best(last, right).sum + stops[last].passengers * distance;
        if (sum <= found.sum) found = { sum, last };
      }
      memory.set(key, found);
    }
    return memory.get(key);
  };
  // The stop that closes last comes first here, so the list is turned around at the end.
  const lastFirst = [];
  const add = (left, right) => {
    const { last } = best(left, right);
    if (last < 0) return;
    lastFirst.push(stops[last].name);
    add(left, last);
    add(last, right);
  };
  add(0, stops.length - 1);
  return lastFirst.reverse();
}

function daysToPlay(coins, rest) {
  // From the last day to the first. With equal sums and equally many days, the later day wins.
  const n = coins.length;
  const sum = new Array(n + 1).fill(0);
  const count = new Array(n + 1).fill(0);
  const next = new Array(n + 1).fill(-1);
  for (let i = n - 1; i >= 0; i--) {
    const after = Math.min(n, i + rest + 1);
    const played = coins[i] + sum[after];
    const days = count[after] + 1;
    const better = played > sum[i + 1] || (played === sum[i + 1] && days < count[i + 1]);
    sum[i] = better ? played : sum[i + 1];
    count[i] = better ? days : count[i + 1];
    next[i] = better ? i : next[i + 1];
  }
  const days = [];
  for (let i = next[0]; i >= 0; i = next[Math.min(n, i + rest + 1)]) days.push(i + 1);
  return days;
}

const city = { closingOrder, daysToPlay };
export default city;
