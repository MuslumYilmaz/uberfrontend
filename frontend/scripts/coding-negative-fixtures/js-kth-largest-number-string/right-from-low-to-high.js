// Right: sorts from the lowest bid to the highest one and counts from the end.
export default function lowestWinningBid(bids, copies) {
  return bids
    .map((bid) => BigInt(bid))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .at(-copies)
    .toString();
}
