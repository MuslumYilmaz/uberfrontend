// Wrong: the length decides first, but the option `numeric` then reads equally long bids in pieces of 254 digits (Node and Chrome).
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const compare = (a, b) => b.length - a.length || b.localeCompare(a, undefined, { numeric: true });
  return [...bids].sort(compare)[copies - 1];
}
