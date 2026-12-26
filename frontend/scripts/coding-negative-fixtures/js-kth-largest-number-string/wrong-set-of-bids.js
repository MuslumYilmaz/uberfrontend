// Wrong: a Set keeps equal bids only once, so two of them get one copy together.
// Fails: gives equal bids a copy each
export default function lowestWinningBid(bids, copies) {
  const ranking = [...new Set(bids)].sort((a, b) => b.length - a.length || (a < b ? 1 : -1));
  return ranking[copies - 1];
}
