// Wrong: localeCompare compares the bids as text from the left.
// Fails: finds the right bid when some bids have more digits than others
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => b.localeCompare(a))[copies - 1];
}
