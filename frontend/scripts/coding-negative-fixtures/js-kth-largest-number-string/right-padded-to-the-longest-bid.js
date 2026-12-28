// Right: makes all bids equally long with zeros at the front, sorts them as text and takes the zeros away again.
export default function lowestWinningBid(bids, copies) {
  const width = Math.max(...bids.map((bid) => bid.length));
  const padded = bids.map((bid) => bid.padStart(width, '0')).sort();
  return padded[padded.length - copies].replace(/^0+/, '');
}
