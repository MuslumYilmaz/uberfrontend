// Wrong: works on a copy in general, but with one copy for sale it sorts the list of the caller.
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  const highestFirst = (a, b) => b.length - a.length || (a === b ? 0 : a > b ? -1 : 1);
  if (copies === 1) {
    const [highest] = bids.sort(highestFirst);
    return highest;
  }
  return [...bids].sort(highestFirst)[copies - 1];
}
