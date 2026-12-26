// Right: groups the lines with Map.groupBy, and counts the dancers in blocks of heights from the back.
function busiestAddresses(lines) {
  const groups = Map.groupBy(lines, (line) => line.split(' ')[1]);
  const most = [...groups.values()].reduce((longest, group) => Math.max(longest, group.length), 0);
  return [...groups].filter(([, group]) => group.length === most).map(([address]) => address).toSorted();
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
  const line = Array.from(heights);
  const rank = new Map();
  for (const height of Float64Array.from(line).sort()) {
    if (!rank.has(height)) rank.set(height, rank.size);
  }
  const width = Math.ceil(Math.sqrt(rank.size + 1));
  const single = new Int32Array(rank.size);
  const block = new Int32Array(width + 1);
  let pairs = 0;
  for (let i = line.length - 1; i >= 0; i--) {
    const place = rank.get(line[i]);
    const own = Math.floor(place / width);
    for (let b = 0; b < own; b++) pairs += block[b];
    for (let k = own * width; k < place; k++) pairs += single[k];
    single[place]++;
    block[own]++;
  }
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
