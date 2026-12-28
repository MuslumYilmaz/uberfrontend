// Wrong: the length decides first, but equally long bids are compared as numbers.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => b.length - a.length || b - a)[copies - 1];
}
