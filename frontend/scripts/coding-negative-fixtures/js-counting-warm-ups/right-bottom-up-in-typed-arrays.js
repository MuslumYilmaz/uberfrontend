// Right: merges parts of 1, 2, 4 and more dancers in typed arrays, and counts from the back half.
function busiestAddresses(lines) {
  const counts = Object.create(null);
  let most = 0;
  let busiest = [];
  for (const line of lines) {
    const address = /\d+\.\d+\.\d+\.\d+/.exec(line)[0];
    counts[address] = (counts[address] ?? 0) + 1;
    if (counts[address] > most) {
      most = counts[address];
      busiest = [address];
    } else if (counts[address] === most) {
      busiest.push(address);
    }
  }
  return busiest.sort((a, b) => a.localeCompare(b));
}

const balancedPieces = (steps) => {
  let balance = 0;
  return [...steps].reduce((pieces, step) => {
    balance += { F: 1, B: -1 }[step];
    return balance ? pieces : pieces + 1;
  }, 0);
};

function pairsOutOfOrder(heights) {
  let from = Float64Array.from(heights);
  let to = new Float64Array(heights.length);
  let pairs = 0;
  for (let width = 1; width < from.length; width *= 2) {
    for (let start = 0; start < from.length; start += 2 * width) {
      const middle = Math.min(start + width, from.length);
      const end = Math.min(start + 2 * width, from.length);
      let f = start;
      let b = middle;
      for (let i = start; i < end; i++) {
        if (f < middle && (b === end || from[f] <= from[b])) {
          // Everybody who left the back half before is smaller.
          pairs += b - middle;
          to[i] = from[f++];
        } else {
          to[i] = from[b++];
        }
      }
    }
    [from, to] = [to, from];
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
