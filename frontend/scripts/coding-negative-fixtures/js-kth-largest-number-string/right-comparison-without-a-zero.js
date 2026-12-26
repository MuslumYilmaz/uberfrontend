// Right: the comparison never returns 0. Which of two equal bids comes first makes no difference for the answer.
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map(BigInt);
  amounts.sort((a, b) => (a > b ? -1 : 1));
  return `${amounts[copies - 1]}`;
}
