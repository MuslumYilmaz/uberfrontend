// Right: sorts the indexes of the bids and looks the bid up at the end.
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => BigInt(bid));
  const order = bids.map((_, index) => index);
  order.sort((a, b) => (amounts[a] === amounts[b] ? a - b : amounts[a] > amounts[b] ? -1 : 1));
  return bids[order[copies - 1]];
}
