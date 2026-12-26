// Wrong: turns the bids into numbers and the answer back into text. A long bid comes back with other digits.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map(Number).sort((a, b) => b - a);
  return String(amounts[copies - 1]);
}
