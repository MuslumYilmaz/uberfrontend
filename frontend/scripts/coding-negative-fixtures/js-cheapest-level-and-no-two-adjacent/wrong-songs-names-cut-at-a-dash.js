// Wrong: puts name and id together in one text and cuts it at the first dash
// Fails: takes the name of every singer as it is written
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
  // "singer-id" texts in a sorted list, so the songs of one singer stand together
  const singerOf = key => key.split('-')[0];
  let left = songs.map(s => `${s.singer}-${s.id}`);
  const first = left[songs.findIndex(s => s.id === firstId)];
  left = left.filter(key => key !== first).sort();
  const order = [firstId];
  let last = singerOf(first);
  while (left.length > 0) {
    const count = {};
    for (const key of left) count[singerOf(key)] = (count[singerOf(key)] ?? 0) + 1;
    const next = Object.keys(count).filter(s => s !== last).sort((a, b) => count[b] - count[a])[0];
    if (next === undefined) return null;
    const i = left.findIndex(key => singerOf(key) === next);
    order.push(Number(left[i].split('-').pop()));
    left.splice(i, 1);
    last = next;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
