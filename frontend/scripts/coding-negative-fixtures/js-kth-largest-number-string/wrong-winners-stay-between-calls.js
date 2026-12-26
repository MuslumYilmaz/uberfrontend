// Wrong: keeps the winners outside of the function, so a second auction starts with the winners of the first one.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
const winners = [];

export default function lowestWinningBid(bids, copies) {
  for (const bid of bids) {
    winners.push(bid);
    winners.sort((a, b) => b.length - a.length || (a < b ? 1 : -1));
    if (winners.length > copies) winners.length = copies;
  }
  return winners[copies - 1];
}
