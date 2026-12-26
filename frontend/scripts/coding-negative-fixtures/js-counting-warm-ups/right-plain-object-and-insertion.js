// Right: a plain object as the counter, the balance as a sum, and a binary insertion into a sorted copy.
function busiestAddresses(lines) {
  const counts = {};
  lines.forEach((line) => {
    const [, address] = line.match(/^\S+ (\S+) /);
    counts[address] = (counts[address] || 0) + 1;
  });
  const most = Math.max(...Object.values(counts));
  return Object.keys(counts)
    .filter((address) => counts[address] === most)
    .sort((a, b) => (a < b ? -1 : 1));
}

function balancedPieces(steps) {
  const values = [...steps].map((step) => (step === 'B' ? 1 : -1));
  return values.filter((_, index) => values.slice(0, index + 1).reduce((sum, value) => sum + value, 0) === 0).length;
}

function pairsOutOfOrder(heights) {
  const seen = [];
  let pairs = 0;
  for (const height of heights) {
    let low = 0;
    let high = seen.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (seen[middle] > height) high = middle;
      else low = middle + 1;
    }
    pairs += seen.length - low;
    seen.splice(low, 0, height);
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
