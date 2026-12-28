// Wrong: looks only at two dancers next to each other.
// Fails: counts every pair with the taller dancer in front, neighbours or not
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
  let pairs = 0;
  for (let i = 1; i < heights.length; i++) {
    if (heights[i - 1] > heights[i]) {
      pairs++;
    }
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
