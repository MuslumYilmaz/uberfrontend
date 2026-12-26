// Right: a number may lose digits, but it never turns the order around. Equal numbers are decided by length and text.
export default function lowestWinningBid(bids, copies) {
  const compare = (a, b) => Number(b) - Number(a) || b.length - a.length || b.localeCompare(a);
  return [...bids].sort(compare)[copies - 1];
}
