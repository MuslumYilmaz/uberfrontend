// Wrong: orders the other songs alone and turns them round when they do not fit behind the first song
// Fails: finds an order when the first singer has most of the songs
// Fails: agrees with a search through all orders for 400 short lists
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
  const first = songs.find(s => s.id === firstId);
  const groups = new Map();
  for (const s of songs) if (s !== first) groups.set(s.singer, [...(groups.get(s.singer) ?? []), s.id]);
  // the usual greedy order for the others, and only then a look at the first song
  const rest = [];
  let last = null;
  while (rest.length < songs.length - 1) {
    let next = null;
    for (const [singer, ids] of groups) if (singer !== last && ids.length > (next === null ? 0 : groups.get(next).length)) next = singer;
    if (next === null) return null;
    rest.push({ id: groups.get(next).pop(), singer: next });
    last = next;
  }
  if (rest[0]?.singer === first.singer) rest.reverse();
  if (rest[0]?.singer === first.singer) return null;
  return [firstId, ...rest.map(s => s.id)];
}

const party = { levelTables, orderSongs };
export default party;
