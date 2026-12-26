// Right: counts between two halves with a sorted copy and a binary search, on every level again.
function busiestAddresses(lines) {
  const counts = new Map();
  let most = 0;
  for (const line of lines) {
    const address = line.split(' ')[1];
    const count = (counts.get(address) ?? 0) + 1;
    counts.set(address, count);
    most = Math.max(most, count);
  }

  const busiest = [];
  for (const [address, count] of counts) {
    if (count === most) {
      busiest.push(address);
    }
  }
  return busiest.sort();
}

function balancedPieces(steps) {
  let balance = 0;
  let pieces = 0;
  for (const step of steps) {
    balance += step === 'F' ? 1 : -1;
    if (balance === 0) {
      pieces++;
    }
  }
  return pieces;
}

function pairsOutOfOrder(heights) {
  if (heights.length < 2) return 0;
  const middle = heights.length >> 1;
  const front = heights.slice(0, middle);
  const back = heights.slice(middle);
  const sorted = [...front].sort((a, b) => a - b);
  let pairs = 0;
  for (const height of back) {
    let low = 0;
    let high = sorted.length;
    while (low < high) {
      const half = (low + high) >> 1;
      if (sorted[half] <= height) low = half + 1;
      else high = half;
    }
    pairs += sorted.length - low;
  }
  return pairs + pairsOutOfOrder(front) + pairsOutOfOrder(back);
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
