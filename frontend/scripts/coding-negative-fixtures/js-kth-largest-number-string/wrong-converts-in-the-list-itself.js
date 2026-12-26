// Wrong: replaces the strings in the list of the caller with BigInts.
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  bids.forEach((bid, index) => {
    bids[index] = BigInt(bid);
  });
  const ranking = [...bids].sort((a, b) => (a === b ? 0 : a > b ? -1 : 1));
  return String(ranking[copies - 1]);
}
