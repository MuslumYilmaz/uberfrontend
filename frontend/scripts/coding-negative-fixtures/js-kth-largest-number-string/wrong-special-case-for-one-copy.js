// Wrong: the order is right, but one copy gets a way of its own with Math.max.
// Fails: tells bids apart that differ in the last digit only
export default function lowestWinningBid(bids, copies) {
  if (copies === 1) return String(Math.max(...bids));
  return [...bids].sort((a, b) => Number(BigInt(b) - BigInt(a)))[copies - 1];
}
