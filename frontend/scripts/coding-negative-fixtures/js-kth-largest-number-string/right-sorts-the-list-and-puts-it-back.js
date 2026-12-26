// Right: sorts the list of the caller, but puts every bid back into its place before it returns.
export default function lowestWinningBid(bids, copies) {
  const original = [...bids];
  bids.sort((a, b) => {
    const difference = BigInt(b) - BigInt(a);
    if (difference === 0n) return 0;
    return difference > 0n ? 1 : -1;
  });
  const result = bids[copies - 1];
  bids.splice(0, bids.length, ...original);
  return result;
}
