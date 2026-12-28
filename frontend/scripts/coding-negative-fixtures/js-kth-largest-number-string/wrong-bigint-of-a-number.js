// Wrong: the plus sign makes a number first, so the BigInt gets a value that has already lost digits.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => (Number.isFinite(+bid) ? BigInt(+bid) : BigInt(Number.MAX_VALUE)));
  amounts.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  return amounts[copies - 1].toString();
}
