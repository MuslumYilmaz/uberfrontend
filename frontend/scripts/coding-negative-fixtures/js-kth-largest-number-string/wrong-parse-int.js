// Wrong: parseInt returns a number too, so the last digits of a long bid are lost.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const ranking = [...bids].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  return ranking[ranking.length - copies];
}
