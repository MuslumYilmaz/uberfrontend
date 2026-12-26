// Wrong: `ranking` is a second name for the same list, not a copy of it.
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  const ranking = bids;
  ranking.sort((a, b) => Number(BigInt(b) - BigInt(a)));
  return ranking[copies - 1];
}
