// Right: turns the difference of two BigInts into a number. The value can be inexact or infinite, its sign cannot.
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => Number(BigInt(b) - BigInt(a)))[copies - 1];
}
