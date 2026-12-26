// Wrong: makes a number first, so digits get lost. A very long bid becomes Infinity, and BigInt() throws for it.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => BigInt(Number(bid)));
  amounts.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  return String(amounts[copies - 1]);
}
