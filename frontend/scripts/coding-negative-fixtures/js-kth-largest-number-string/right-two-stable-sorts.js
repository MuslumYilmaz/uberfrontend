// Right: sorts as text first and by length afterwards. The second sort keeps the order of equally long bids.
export default function lowestWinningBid(bids, copies) {
  const ranking = [...bids].sort().reverse();
  ranking.sort((a, b) => b.length - a.length);
  return ranking[copies - 1];
}
