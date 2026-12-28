// Wrong: the comparison says "longer or later in the alphabet", so a short bid can win against a longer one.
// Fails: finds the right bid when some bids have more digits than others
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const ranking = [...bids].sort((a, b) => (a.length > b.length || a > b ? -1 : 1));
  return ranking[copies - 1];
}
