// Right: keeps the count in 32 bits without a sign. That is enough: 70,000 dancers make at most 2,449,965,000 pairs.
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
  const pairs = new Uint32Array(1);
  const sort = (line) => {
    if (line.length < 2) return line;
    const middle = line.length >> 1;
    const front = sort(line.slice(0, middle));
    const back = sort(line.slice(middle));
    const sorted = [];
    let f = 0;
    let b = 0;
    while (f < front.length && b < back.length) {
      if (front[f] <= back[b]) {
        sorted.push(front[f++]);
      } else {
        pairs[0] += front.length - f;
        sorted.push(back[b++]);
      }
    }
    return sorted.concat(front.slice(f), back.slice(b));
  };
  sort(heights);
  return pairs[0];
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
