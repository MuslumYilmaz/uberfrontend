// Wrong: the minus sign turns both strings into numbers, with the same loss of digits as Number().
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => b - a)[copies - 1];
}
