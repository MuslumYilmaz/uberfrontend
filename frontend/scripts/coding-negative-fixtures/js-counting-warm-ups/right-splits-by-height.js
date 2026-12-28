// Right: splits the line into smaller and taller dancers, as a quicksort does, and counts while it splits.
function busiestAddresses(lines) {
  const counts = new Map();
  for (const address of lines.map((line) => line.split(' ')[1]).sort()) {
    counts.set(address, (counts.get(address) || 0) + 1);
  }
  let most = 0;
  for (const count of counts.values()) if (count > most) most = count;
  return [...counts.keys()].filter((address) => counts.get(address) === most);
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

// Always the same numbers, but scattered: a fixed place, such as the middle, is slow for some lines.
let number = 1;
const nextNumber = () => (number = (Math.imul(number, 1664525) + 1013904223) >>> 0);

function pairsOutOfOrder(heights) {
  if (heights.length < 2) return 0;
  const pivot = heights[nextNumber() % heights.length];
  const smaller = [];
  const taller = [];
  let equal = 0;
  let pairs = 0;
  for (const height of heights) {
    if (height < pivot) {
      pairs += equal + taller.length;
      smaller.push(height);
    } else if (height > pivot) {
      taller.push(height);
    } else {
      pairs += taller.length;
      equal++;
    }
  }
  return pairs + pairsOutOfOrder(smaller) + pairsOutOfOrder(taller);
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
