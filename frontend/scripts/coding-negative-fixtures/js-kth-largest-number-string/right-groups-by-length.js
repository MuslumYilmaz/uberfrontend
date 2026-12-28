// Right: puts bids of the same length into one group and sorts only the group that holds the answer.
export default function lowestWinningBid(bids, copies) {
  const groups = new Map();
  for (const bid of bids) {
    if (!groups.has(bid.length)) groups.set(bid.length, []);
    groups.get(bid.length).push(bid);
  }
  let left = copies;
  for (const length of [...groups.keys()].sort((a, b) => b - a)) {
    const group = groups.get(length);
    if (left <= group.length) return group.sort().reverse()[left - 1];
    left -= group.length;
  }
}
