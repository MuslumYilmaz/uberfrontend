// Wrong: sorts the tied addresses by their numbers, so .9 comes before .10.
// Fails: puts tied addresses in the order that sort() without arguments gives
function busiestAddresses(lines) {
  const counts = new Map();
  for (const line of lines) {
    const address = line.split(' ')[1];
    counts.set(address, (counts.get(address) ?? 0) + 1);
  }
  const most = Math.max(...counts.values());
  return [...counts.keys()]
    .filter((address) => counts.get(address) === most)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    ;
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
