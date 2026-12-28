// Wrong: compares the length and the first 900 digits as text. The rest of a longer bid is never read.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const start = (bid) => bid.slice(0, 900);
  return [...bids].sort((a, b) => b.length - a.length || start(b).localeCompare(start(a)))[copies - 1];
}
