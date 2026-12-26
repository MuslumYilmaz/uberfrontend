// Wrong: compares the length, the first 15 digits and the last 15 digits, but never the digits in the middle.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const compare = (a, b) =>
    b.length - a.length ||
    Number(b.slice(0, 15)) - Number(a.slice(0, 15)) ||
    Number(b.slice(-15)) - Number(a.slice(-15));
  return [...bids].sort(compare)[copies - 1];
}
