// Wrong: keeps every height once, so a second dancer of the same height is not counted.
// Fails: does not count two dancers of the same height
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
  const seen = [];
  let pairs = 0;
  for (const height of heights) {
    let low = 0;
    let high = seen.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (seen[middle] <= height) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    pairs += seen.length - low;
    if (seen[low - 1] !== height) {
      seen.splice(low, 0, height);
    }
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
