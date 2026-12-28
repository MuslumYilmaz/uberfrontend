// Right: reads the line from the back with a Fenwick tree, and sorts the log entries by number and address.
function busiestAddresses(lines) {
  if (lines.length === 0) {
    return [];
  }
  const counts = new Map();
  for (const line of lines) {
    const start = line.indexOf(' ') + 1;
    const address = line.slice(start, line.indexOf(' ', start));
    counts.set(address, (counts.has(address) ? counts.get(address) : 0) + 1);
  }
  const ranking = [...counts].sort(([a, m], [b, n]) => n - m || (a < b ? -1 : 1));
  return ranking.filter(([, count]) => count === ranking[0][1]).map(([address]) => address);
}

function balancedPieces(steps) {
  let forward = 0;
  let back = 0;
  let pieces = 0;
  for (let i = 0; i < steps.length; i++) {
    if (steps[i] === 'F') forward += 1;
    else back += 1;
    if (forward === back) {
      pieces += 1;
      forward = 0;
      back = 0;
    }
  }
  return pieces;
}

function pairsOutOfOrder(heights) {
  const order = Float64Array.from(new Set(heights)).sort();
  const rankOf = (height) => {
    let low = 0;
    let high = order.length - 1;
    while (order[low] !== height) {
      const middle = Math.floor((low + high) / 2);
      if (order[middle] < height) low = middle + 1;
      else {
        high = middle;
        if (order[middle] === height) low = middle;
      }
    }
    return low + 1;
  };
  const tree = new Uint32Array(order.length + 1);
  let pairs = 0;
  for (let i = heights.length - 1; i >= 0; i--) {
    const rank = rankOf(heights[i]);
    for (let node = rank - 1; node > 0; node &= node - 1) pairs += tree[node];
    for (let node = rank; node < tree.length; node += node & -node) tree[node] += 1;
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
