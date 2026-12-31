// Wrong: sorts the singers once and then goes round and round, without looking at the sizes again
// Fails: never plays two songs of the same singer one after the other
// Fails: begins with the chosen song, wherever it stands in the list
// Fails: finds an order when the first singer has most of the songs
// Fails: finds an order when another singer has many songs
// Fails: agrees with a search through all orders for 400 short lists
// Fails: orderSongs finds an order in time for up to 500 songs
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
  const first = songs.find((song) => song.id === firstId);
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id !== firstId) groups.get(singer).push(id);
  }
  const lists = [...groups].sort((a, b) => b[1].length - a[1].length);
  const order = [firstId];
  let last = first.singer;
  while (order.length < songs.length) {
    const before = order.length;
    for (const [singer, ids] of lists) {
      if (singer === last || ids.length === 0) continue;
      order.push(ids.pop());
      last = singer;
    }
    if (order.length === before) return null;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
