// Wrong: rounds the heights to 7 decimals, so two heights that differ less than that look equal.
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
  const places = heights.map((height) => Math.round(height * 1e7));
  const order = [...new Set(places)].sort((a, b) => a - b);
  const rank = new Map(order.map((place, index) => [place, index + 1]));
  const tree = new Array(order.length + 1).fill(0);
  let pairs = 0;
  places.forEach((place, before) => {
    let notTaller = 0;
    for (let i = rank.get(place); i > 0; i -= i & -i) {
      notTaller += tree[i];
    }
    pairs += before - notTaller;
    for (let i = rank.get(place); i < tree.length; i += i & -i) {
      tree[i]++;
    }
  });
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
