// Right: uses a number as long as it is safe, and a BigInt above that. The operators > and < compare both kinds exactly.
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => (Number.isSafeInteger(Number(bid)) ? Number(bid) : BigInt(bid)));
  const order = bids.map((_, index) => index);
  order.sort((a, b) => (amounts[a] > amounts[b] ? -1 : amounts[a] < amounts[b] ? 1 : 0));
  return bids[order[copies - 1]];
}
