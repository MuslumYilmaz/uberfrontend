// Wrong: starts with one piece and adds the cuts, so an empty string gives 1.
// Fails: gives 0 for an empty string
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
  let cuts = 0;
  for (let i = 0; i < steps.length - 1; i++) {
    balance += steps[i] === 'F' ? 1 : -1;
    if (balance === 0) {
      cuts++;
    }
  }
  return cuts + 1;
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
