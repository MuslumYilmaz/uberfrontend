// Wrong: compares numbers and lets the text decide when the two numbers are equal, also when one bid is longer.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => Number(b) - Number(a) || b.localeCompare(a))[copies - 1];
}
