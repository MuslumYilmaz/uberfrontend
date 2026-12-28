// Right: old syntax: var, for loops and a selection sort by hand.
function isHigher(a, b) {
  if (a.length !== b.length) return a.length > b.length;
  for (var i = 0; i < a.length; i += 1) {
    if (a.charCodeAt(i) !== b.charCodeAt(i)) return a.charCodeAt(i) > b.charCodeAt(i);
  }
  return false;
}

export default function lowestWinningBid(bids, copies) {
  var ranking = bids.slice();
  for (var i = 0; i < copies; i += 1) {
    var highest = i;
    for (var j = i + 1; j < ranking.length; j += 1) {
      if (isHigher(ranking[j], ranking[highest])) highest = j;
    }
    var bid = ranking[highest];
    ranking[highest] = ranking[i];
    ranking[i] = bid;
  }
  return ranking[copies - 1];
}
