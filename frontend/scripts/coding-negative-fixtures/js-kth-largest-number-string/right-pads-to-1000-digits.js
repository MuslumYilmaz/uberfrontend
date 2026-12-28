// Right: the page limits a bid to 1,000 digits, so zeros up to this width are enough to compare the bids as text.
export default function lowestWinningBid(bids, copies) {
  const padded = (bid) => bid.padStart(1000, '0');
  return [...bids].sort((a, b) => padded(b).localeCompare(padded(a)))[copies - 1];
}
