// Wrong: sorts the list of the caller while it counts.
// Fails: leaves the list of heights as it is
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
  const sortPart = (start, end) => {
    if (end - start < 2) {
      return;
    }
    const middle = Math.floor((start + end) / 2);
    sortPart(start, middle);
    sortPart(middle, end);
    const front = heights.slice(start, middle);
    const back = heights.slice(middle, end);
    let f = 0;
    let b = 0;
    for (let i = start; i < end; i++) {
      if (b === back.length || (f < front.length && front[f] <= back[b])) {
        heights[i] = front[f++];
      } else {
        heights[i] = back[b++];
        pairs += front.length - f;
      }
    }
  };
  sortPart(0, heights.length);
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
