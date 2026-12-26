// Wrong: sort() without a comparison puts the bids in the order of a dictionary, so '9' counts as higher than '100'.
// Fails: finds the right bid when some bids have more digits than others
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort().reverse()[copies - 1];
}
