// Wrong: compares numbers. Two different long bids can become the same number, and then their order is an accident.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => Number(b) - Number(a))[copies - 1];
}
