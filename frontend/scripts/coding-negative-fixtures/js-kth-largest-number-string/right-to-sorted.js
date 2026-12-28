// Right: toSorted returns a new array, so no copy is needed before.
export default function lowestWinningBid(bids, copies) {
  return bids.toSorted((a, b) => b.length - a.length || (b > a) - (b < a))[copies - 1];
}
