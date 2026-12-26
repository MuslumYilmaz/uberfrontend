// Wrong: sorts the heights with a collator for numbers in texts, which reads .25 as 25 and .4 as 4.
// Fails: compares heights as numbers of any size, decimals included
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
  const order = [...new Set(heights)].sort(new Intl.Collator('en', { numeric: true }).compare);
  const place = new Map(order.map((height, index) => [height, index]));
  let size = 1;
  while (size < order.length) {
    size *= 2;
  }

  // tree[size + place] counts the dancers of one height.
  // An entry above them counts the dancers of the two entries below it. tree[1] at the top is not used.
  const tree = new Array(2 * size).fill(0);
  let pairs = 0;
  for (const height of heights) {
    let node = size + place.get(height);
    while (node > 1) {
      if (node % 2 === 0) {
        // The entry to the right counts only taller dancers.
        pairs += tree[node + 1];
      }
      tree[node]++;
      node = Math.floor(node / 2);
    }
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
