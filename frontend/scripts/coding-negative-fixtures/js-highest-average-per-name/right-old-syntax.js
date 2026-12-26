// Right: old syntax: var, for loops and an object whose keys start with a sign of their own.
function topAverage(rounds) {
  var totals = {};
  var keys = [];
  var i;
  for (i = 0; i < rounds.length; i++) {
    var key = '$' + rounds[i][0];
    if (!totals.hasOwnProperty(key)) {
      totals[key] = { sum: 0, count: 0 };
      keys.push(key);
    }
    totals[key].sum += rounds[i][1];
    totals[key].count++;
  }
  if (keys.length === 0) return null;
  var best = totals[keys[0]].sum / totals[keys[0]].count;
  for (i = 1; i < keys.length; i++) {
    var average = totals[keys[i]].sum / totals[keys[i]].count;
    if (average > best) best = average;
  }
  return best;
}

export default topAverage;
