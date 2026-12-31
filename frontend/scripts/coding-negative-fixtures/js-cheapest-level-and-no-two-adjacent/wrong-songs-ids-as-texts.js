// Wrong: collects the ids as keys of an object, so they come back as texts
// Fails: never plays two songs of the same singer one after the other
// Fails: begins with the chosen song, wherever it stands in the list
// Fails: finds an order when the first singer has most of the songs
// Fails: finds an order when another singer has many songs
// Fails: works with one song and with two songs
// Fails: plays every song when two songs have the same singer and the same title
// Fails: returns every id as it is, also 0
// Fails: takes the name of every singer as it is written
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
  const singerOf = {};
  const left = new Map();
  for (const { id, singer } of songs) {
    singerOf[id] = singer;
    if (id !== firstId) left.set(singer, (left.get(singer) ?? 0) + 1);
  }
  const waiting = Object.keys(singerOf).filter((id) => id !== String(firstId));
  const order = [firstId];
  let last = singerOf[firstId];
  while (waiting.length > 0) {
    let next = null;
    for (const [singer, count] of left) if (singer !== last && count > (left.get(next) ?? 0)) next = singer;
    if (next === null) return null;
    order.push(...waiting.splice(waiting.findIndex((id) => singerOf[id] === next), 1));
    left.set(next, left.get(next) - 1);
    last = next;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
