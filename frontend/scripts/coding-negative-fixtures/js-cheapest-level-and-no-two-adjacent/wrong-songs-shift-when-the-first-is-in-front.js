// Wrong: takes the first song out of the list of the caller when it already stands in front
// Fails: never plays two songs of the same singer one after the other
// Fails: finds an order when another singer has many songs
// Fails: returns null when one singer has too many songs
// Fails: returns null when no right order begins with the chosen song
// Fails: works with one song and with two songs
// Fails: plays every song when two songs have the same singer and the same title
// Fails: returns every id as it is, also 0
// Fails: takes the name of every singer as it is written
// Fails: agrees with a search through all orders for 400 short lists
// Fails: orderSongs returns null in time when up to 500 songs have no right order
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
  let first, rest;
  if (songs[0].id === firstId) {
    first = songs.shift();
    rest = songs;
  } else {
    first = songs.find(s => s.id === firstId);
    rest = songs.filter(s => s !== first);
  }
  const groups = new Map();
  for (const { id, singer } of rest) groups.set(singer, [...(groups.get(singer) ?? []), id]);
  const order = [firstId];
  let last = first.singer;
  for (let n = rest.length; n > 0; n -= 1) {
    const next = [...groups].filter(([s, ids]) => s !== last && ids.length).sort((a, b) => b[1].length - a[1].length)[0];
    if (!next) return null;
    order.push(next[1].pop());
    last = next[0];
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
