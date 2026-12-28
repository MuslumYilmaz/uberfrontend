// Wrong: counts on an object that puts its keys in order. It does so only for whole numbers below 4294967295.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const counts = {};
  for (const bid of bids) counts[bid] = (counts[bid] ?? 0) + 1;
  const ranking = Object.keys(counts).flatMap((bid) => Array(counts[bid]).fill(bid)).reverse();
  return ranking[copies - 1];
}
