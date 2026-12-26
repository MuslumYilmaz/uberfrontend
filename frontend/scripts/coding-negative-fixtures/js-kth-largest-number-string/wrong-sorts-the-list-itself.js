// Wrong: sort() changes the list of the caller.
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  return bids.sort((a, b) => b.length - a.length || (a === b ? 0 : a > b ? -1 : 1))[copies - 1];
}
