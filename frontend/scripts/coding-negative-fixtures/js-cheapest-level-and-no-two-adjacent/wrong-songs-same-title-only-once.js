// Wrong: keeps only one of two songs with the same singer and the same title
// Fails: plays every song when two songs have the same singer and the same title
function levelTables(heights, downPrice, upPrice) {
  // The copy keeps the list of the caller as it is.
  const sorted = [...heights].sort((a, b) => a - b);
  const lowest = sorted[0];

  // At the lowest height, no table goes up and all the others come down.
  let stepsUp = 0;
  let stepsDown = 0;
  for (const height of sorted) stepsDown += height - lowest;
  let best = { height: lowest, cost: stepsDown * downPrice };

  for (let i = 1; i < sorted.length; i += 1) {
    const rise = sorted[i] - sorted[i - 1];
    stepsUp += rise * i; // the i tables in front of this one go up further
    stepsDown -= rise * (sorted.length - i); // this one and those behind it come down less
    const cost = stepsDown * downPrice + stepsUp * upPrice;
    if (cost < best.cost) best = { height: sorted[i], cost };
  }
  return best;
}

function orderSongs(songs, firstId) {
  const groups = new Map();
  const seen = new Set();
  let last = null;
  let count = 0;
  for (const { id, singer, title } of [...songs].sort((a, b) => Number(b.id === firstId) - Number(a.id === firstId))) {
    const key = JSON.stringify([singer, title]);
    if (seen.has(key)) continue;
    seen.add(key);
    count += 1;
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) last = singer;
    else groups.get(singer).push(id);
  }
  const order = [firstId];
  while (order.length < count) {
    let next = null;
    for (const [singer, ids] of groups) if (singer !== last && ids.length > (groups.get(next)?.length ?? 0)) next = singer;
    if (next === null) return null;
    order.push(groups.get(next).pop());
    last = next;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
