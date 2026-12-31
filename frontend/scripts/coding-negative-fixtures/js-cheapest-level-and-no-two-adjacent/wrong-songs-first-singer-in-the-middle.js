// Wrong: fills every other place, but the first singer comes before the others and gets place 1
// Fails: never plays two songs of the same singer one after the other
// Fails: begins with the chosen song, wherever it stands in the list
// Fails: finds an order when the first singer has most of the songs
// Fails: finds an order when another singer has many songs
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
  const groups = new Map();
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id !== firstId) groups.get(singer).push(id);
  }
  const firstSinger = songs.find((song) => song.id === firstId).singer;
  const sameSinger = groups.get(firstSinger);
  groups.delete(firstSinger);
  const others = [...groups.values()].sort((a, b) => b.length - a.length);
  if (sameSinger.length > Math.floor((songs.length - 1) / 2)) return null;
  if (others.length > 0 && others[0].length > Math.ceil((songs.length - 1) / 2)) return null;
  const queue = [sameSinger, ...others].flat();
  const order = [firstId];
  let place = 1;
  for (const id of queue) {
    order[place] = id;
    place += 2;
    if (place >= songs.length) place = 2;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
