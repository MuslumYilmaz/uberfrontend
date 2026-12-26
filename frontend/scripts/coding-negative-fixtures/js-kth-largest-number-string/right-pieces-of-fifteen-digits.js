// Right: compares numbers, but only pieces of 15 digits, which a number holds exactly.
function compare(a, b) {
  if (a.length !== b.length) return b.length - a.length;
  for (let start = 0; start < a.length; start += 15) {
    const difference = Number(b.slice(start, start + 15)) - Number(a.slice(start, start + 15));
    if (difference !== 0) return difference;
  }
  return 0;
}

export default function lowestWinningBid(bids, copies) {
  return [...bids].sort(compare)[copies - 1];
}
