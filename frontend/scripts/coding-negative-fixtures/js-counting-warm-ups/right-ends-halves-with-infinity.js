// Right: puts Infinity at the end of both halves, so the merge needs no check for their ends.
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
  const sort = (line) => {
    if (line.length < 2) {
      return line;
    }
    const middle = line.length >> 1;
    const front = [...sort(line.slice(0, middle)), Infinity];
    const back = [...sort(line.slice(middle)), Infinity];
    const sorted = [];
    let f = 0;
    let b = 0;
    while (sorted.length < line.length) {
      if (front[f] <= back[b]) {
        sorted.push(front[f++]);
      } else {
        pairs += front.length - 1 - f;
        sorted.push(back[b++]);
      }
    }
    return sorted;
  };
  sort(heights);
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
