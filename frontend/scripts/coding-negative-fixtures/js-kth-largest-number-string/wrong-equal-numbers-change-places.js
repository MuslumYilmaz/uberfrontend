// Wrong: compares numbers and puts the later one of two equal numbers first.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => (Number(a) >= Number(b) ? -1 : 1))[copies - 1];
}
