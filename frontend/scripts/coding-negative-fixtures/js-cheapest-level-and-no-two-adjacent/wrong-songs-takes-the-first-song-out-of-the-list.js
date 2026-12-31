// Wrong: takes the first song out of the list of the caller
// Fails: never plays two songs of the same singer one after the other
// Fails: begins with the chosen song, wherever it stands in the list
// Fails: finds an order when the first singer has most of the songs
// Fails: finds an order when another singer has many songs
// Fails: returns null when one singer has too many songs
// Fails: returns null when no right order begins with the chosen song
// Fails: works with one song and with two songs
// Fails: plays every song when two songs have the same singer and the same title
// Fails: returns every id as it is, also 0
// Fails: takes the name of every singer as it is written
// Fails: agrees with a search through all orders for 400 short lists
// Fails: does not change the list or its songs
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
  const [first] = songs.splice(songs.findIndex((song) => song.id === firstId), 1);
  const groups = new Map(); // singer -> the ids of the songs that still have to be played
  let last = first.singer; // the singer of the song that was played last
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    groups.get(singer).push(id);
  }

  const order = [firstId];
  while (order.length <= songs.length) {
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
