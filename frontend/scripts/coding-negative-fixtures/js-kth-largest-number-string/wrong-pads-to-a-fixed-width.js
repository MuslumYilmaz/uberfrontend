// Wrong: fills all bids up to 64 digits. Longer bids get no zeros and are compared as text.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const padded = (bid) => bid.padStart(64, '0');
  return [...bids].sort((a, b) => (padded(a) < padded(b) ? 1 : -1))[copies - 1];
}
