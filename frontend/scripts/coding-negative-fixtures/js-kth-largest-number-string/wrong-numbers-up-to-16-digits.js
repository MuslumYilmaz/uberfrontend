// Wrong: uses a number up to 16 digits, because Number.MAX_SAFE_INTEGER has 16. But not every number with 16 digits is safe.
// Fails: tells bids apart that differ in the last digit only
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => (bid.length <= 16 ? Number(bid) : BigInt(bid)));
  const order = bids.map((_, index) => index);
  order.sort((a, b) => (amounts[a] > amounts[b] ? -1 : amounts[a] < amounts[b] ? 1 : 0));
  return bids[order[copies - 1]];
}
