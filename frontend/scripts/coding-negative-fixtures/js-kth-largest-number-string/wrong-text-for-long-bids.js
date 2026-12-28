// Wrong: compares short bids as numbers and long ones as text, without looking at the length.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const compare = (a, b) => {
    if (Number(a) <= Number.MAX_SAFE_INTEGER || Number(b) <= Number.MAX_SAFE_INTEGER) return Number(b) - Number(a);
    return b.localeCompare(a);
  };
  return [...bids].sort(compare)[copies - 1];
}
