// Wrong: counts every step that finds a partner on the stack, and not only the last one of a piece.
// Fails: does not end a piece before it is balanced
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
  const stack = [];
  let pieces = 0;
  for (const step of steps) {
    if (stack.length > 0 && stack[stack.length - 1] !== step) {
      stack.pop();
      pieces++;
    } else {
      stack.push(step);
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
