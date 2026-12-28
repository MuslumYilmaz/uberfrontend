// Wrong: sorts the given log itself, with the newest line first.
// Fails: leaves the list of lines as it is
function busiestAddresses(lines) {
  lines.sort().reverse();
  const counts = new Map();
  for (const line of lines) {
    const address = line.split(' ')[1];
    counts.set(address, (counts.get(address) || 0) + 1);
  }
  const most = Math.max(0, ...counts.values());
  return [...counts.keys()].filter((address) => counts.get(address) === most).sort();
}

function balancedPieces(steps) {
  let balance = 0;
  let pieces = 0;
  for (const step of steps) {
    balance += step === 'F' ? 1 : -1;
    if (balance === 0) pieces++;
  }
  return pieces;
}

function pairsOutOfOrder(heights) {
  let pairs = 0;
  const sort = (line) => {
    if (line.length < 2) return line;
    const middle = line.length >> 1;
    const front = sort(line.slice(0, middle));
    const back = sort(line.slice(middle));
    const sorted = [];
    let f = 0;
    let b = 0;
    while (f < front.length && b < back.length) {
      if (front[f] <= back[b]) sorted.push(front[f++]);
      else {
        pairs += front.length - f;
        sorted.push(back[b++]);
      }
    }
    return sorted.concat(front.slice(f), back.slice(b));
  };
  sort(heights);
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
