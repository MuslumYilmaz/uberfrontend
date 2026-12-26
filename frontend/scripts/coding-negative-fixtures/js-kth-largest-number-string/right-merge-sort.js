// Right: a merge sort by hand.
const wins = (a, b) => BigInt(a) >= BigInt(b);

function sortFromHighToLow(bids) {
  if (bids.length < 2) return bids;
  const middle = bids.length >> 1;
  const left = sortFromHighToLow(bids.slice(0, middle));
  const right = sortFromHighToLow(bids.slice(middle));
  const merged = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    if (j === right.length || (i < left.length && wins(left[i], right[j]))) merged.push(left[i++]);
    else merged.push(right[j++]);
  }
  return merged;
}

export default function lowestWinningBid(bids, copies) {
  return sortFromHighToLow(bids)[copies - 1];
}
