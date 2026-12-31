// Wrong: walks through the list and swaps a repeated singer with the next other one, so the end can fail
// Fails: never plays two songs of the same singer one after the other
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
  const order = songs.filter((song) => song.id === firstId).concat(songs.filter((song) => song.id !== firstId));
  for (let i = 1; i < order.length; i += 1) {
    if (order[i].singer !== order[i - 1].singer) continue;
    const other = order.findIndex((song, place) => place > i && song.singer !== order[i].singer);
    if (other === -1) return null;
    [order[i], order[other]] = [order[other], order[i]];
  }
  return order.map((song) => song.id);
}

const party = { levelTables, orderSongs };
export default party;
