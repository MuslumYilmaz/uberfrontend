// Right: sorts the indexes of the dancers by height, and reads the heights from the list again and again.
function busiestAddresses(lines) {
  const visits = lines.map((line) => line.split(' ')[1]);
  const count = (address) => visits.filter((visit) => visit === address).length;
  const addresses = Array.from(new Set(visits)).sort();
  const most = addresses.reduce((highest, address) => Math.max(highest, count(address)), 0);
  return addresses.filter((address) => count(address) === most);
}

function balancedPieces(steps) {
  const pieces = [];
  let piece = '';
  for (const step of steps) {
    piece += step;
    if (piece.split('F').length === piece.split('B').length) {
      pieces.push(piece);
      piece = '';
    }
  }
  return pieces.length;
}

function pairsOutOfOrder(heights) {
  // The order in which the dancers would stand: for each of them, count who is still missing in front.
  const indexes = Array.from(heights.keys()).sort((a, b) => heights[a] - heights[b] || a - b);
  const tree = new Array(heights.length + 1).fill(0);
  let pairs = 0;
  indexes.forEach((index) => {
    let placedInFront = 0;
    for (let i = index; i > 0; i -= i & -i) placedInFront += tree[i];
    pairs += index - placedInFront;
    for (let i = index + 1; i < tree.length; i += i & -i) tree[i] += 1;
  });
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
