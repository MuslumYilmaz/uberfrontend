// Right: the length decides first, and localeCompare decides between equally long bids.
export default function lowestWinningBid(bids, copies) {
  const ranking = [...bids].sort((a, b) => b.length - a.length || b.localeCompare(a));
  return ranking[copies - 1];
}
