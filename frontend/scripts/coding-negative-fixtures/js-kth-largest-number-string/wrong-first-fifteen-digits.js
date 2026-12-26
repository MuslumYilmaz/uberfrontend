// Wrong: compares the length and the first 15 digits, and leaves out the rest.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const start = (bid) => Number(bid.slice(0, 15));
  return [...bids].sort((a, b) => b.length - a.length || start(b) - start(a))[copies - 1];
}
