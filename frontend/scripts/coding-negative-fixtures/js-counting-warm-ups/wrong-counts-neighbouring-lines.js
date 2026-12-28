// Wrong: counts only lines of the same address that follow each other.
// Fails: finds the address that appears in the most lines
function busiestAddresses(lines) {
  const visits = lines.map((line) => line.split(' ')[1]);
  const longest = new Map();
  let run = 0;
  visits.forEach((address, index) => {
    run = address === visits[index - 1] ? run + 1 : 1;
    longest.set(address, Math.max(longest.get(address) ?? 0, run));
  });
  const most = Math.max(...longest.values());
  return [...longest.keys()].filter((address) => longest.get(address) === most).sort();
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

  // Returns the dancers from small to tall and counts the pairs on the way.
  const sortAndCount = (line) => {
    if (line.length < 2) {
      return line;
    }
    const middle = Math.floor(line.length / 2);
    const front = sortAndCount(line.slice(0, middle));
    const back = sortAndCount(line.slice(middle));
    const sorted = [];
    let f = 0;
    let b = 0;
    while (f < front.length && b < back.length) {
      if (front[f] <= back[b]) {
        sorted.push(front[f]);
        f++;
      } else {
        // Everybody who is left in front is taller than this dancer.
        pairs += front.length - f;
        sorted.push(back[b]);
        b++;
      }
    }
    return sorted.concat(front.slice(f), back.slice(b));
  };

  sortAndCount(heights);
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
