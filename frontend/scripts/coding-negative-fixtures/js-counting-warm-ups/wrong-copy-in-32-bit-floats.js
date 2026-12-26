// Wrong: copies the heights into a Float32Array, which keeps about 7 digits, so heights that are nearly equal become equal.
// Fails: compares heights as numbers of any size, decimals included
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
  const line = Float32Array.from(heights);
  const merged = new Float32Array(line.length);
  let pairs = 0;
  const sortPart = (start, end) => {
    if (end - start < 2) {
      return;
    }
    const middle = (start + end) >> 1;
    sortPart(start, middle);
    sortPart(middle, end);
    let f = start;
    let b = middle;
    for (let i = start; i < end; i++) {
      if (b === end || (f < middle && line[f] <= line[b])) {
        merged[i] = line[f++];
      } else {
        pairs += middle - f;
        merged[i] = line[b++];
      }
    }
    line.set(merged.subarray(start, end), start);
  };
  sortPart(0, line.length);
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
