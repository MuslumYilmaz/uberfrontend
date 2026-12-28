// Wrong: filters the visits and not the addresses, so an address comes back once for every line.
// Fails: finds the address that appears in the most lines
// Fails: returns all addresses that share the highest number of lines
function busiestAddresses(lines) {
  const visits = lines.map((line) => line.split(' ')[1]);
  const counts = new Map();
  for (const address of visits) {
    counts.set(address, (counts.get(address) ?? 0) + 1);
  }
  const most = Math.max(...counts.values());
  return visits.filter((address) => counts.get(address) === most).sort();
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
