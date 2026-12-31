// Wrong: looks for the first and the last equal table again for every table, which is too slow for many equal heights
// Fails: levelTables gives the right answer in time when many heights are equal
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  const n = sorted.length;
  const sums = [0];
  for (const h of sorted) sums.push(sums[sums.length - 1] + h);
  let best = { height: 0, cost: Infinity };
  for (let i = 0; i < n; i += 1) {
    let lower = i,
      higher = i; // skip all tables with the same height, on both sides
    while (sorted[lower - 1] === sorted[i]) lower -= 1;
    while (sorted[higher + 1] === sorted[i]) higher += 1;
    const up = lower * sorted[i] - sums[lower];
    const down = sums[n] - sums[higher + 1] - (n - higher - 1) * sorted[i];
    const cost = down * downPrice + up * upPrice;
    if (cost < best.cost) best = { height: sorted[i], cost };
  }
  return best;
}

function orderSongs(songs, firstId) {
  const groups = new Map(); // singer -> the ids of the songs that still have to be played
  let last = null; // the singer of the song that was played last
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) last = singer;
    else groups.get(singer).push(id);
  }

  const order = [firstId];
  while (order.length < songs.length) {
    let next = null; // the singer with the most songs left, without the last one
    let most = 0;
    for (const [singer, ids] of groups) {
      if (singer !== last && ids.length > most) {
        next = singer;
        most = ids.length;
      }
    }
    if (next === null) return null;
    order.push(groups.get(next).pop());
    last = next;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
