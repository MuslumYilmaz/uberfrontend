// Wrong: the option `numeric` reads at most 254 digits at a time (Node and Chrome), so very long bids come out in the wrong order.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[copies - 1];
}
