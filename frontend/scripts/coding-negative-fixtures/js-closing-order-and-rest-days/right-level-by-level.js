// Right: closes the stops that are deepest in the plan first, wherever they are, and takes half a coin away for every day of playing
function closingOrder(stops) {
  const n = stops.length;
  const cost = Array.from({ length: n }, () => new Array(n).fill(0));
  const split = Array.from({ length: n }, () => new Array(n).fill(null));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 2; j < n; j++) {
      let best = null;
      for (let k = i + 1; k < j; k++) {
        const c = cost[i][k] + cost[k][j] + (stops[j].km - stops[i].km) * stops[k].passengers;
        if (best === null || c < best) {
          best = c;
          split[i][j] = k;
        }
      }
      cost[i][j] = best;
    }
  }
  const levels = [];
  const queue = [[0, n - 1, 0]];
  while (queue.length) {
    const [i, j, level] = queue.pop();
    const k = split[i][j];
    if (k === null) continue;
    levels.push([level, stops[k].name]);
    queue.push([i, k, level + 1], [k, j, level + 1]);
  }
  return levels.sort((a, b) => b[0] - a[0]).map(([, name]) => name);
}

function daysToPlay(coins, rest) {
  // Every coin counts two points, and every day of playing takes one point away.
  const points = coins.map((c) => 2 * c - 1);
  const best = [];
  const at = (i) => (i < 0 ? 0 : best[i]);
  points.forEach((p, i) => best.push(Math.max(at(i - 1), p + at(i - rest - 1))));
  const days = [];
  for (let i = coins.length - 1; i >= 0; i--) {
    if (best[i] !== at(i - 1)) {
      days.push(i + 1);
      i -= rest;
    }
  }
  return days.reverse();
}

const city = { closingOrder, daysToPlay };
export default city;
