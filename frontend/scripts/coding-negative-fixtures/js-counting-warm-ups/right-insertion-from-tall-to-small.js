// Right: keeps the dancers so far in a typed array from tall to small, and moves entries with copyWithin.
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
  const sorted = new Float64Array(heights.length);
  let size = 0;
  let pairs = 0;
  for (const height of heights) {
    let low = 0;
    let high = size;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sorted[middle] > height) low = middle + 1;
      else high = middle;
    }
    pairs += low;
    sorted.copyWithin(low + 1, low, size);
    sorted[low] = height;
    size++;
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
