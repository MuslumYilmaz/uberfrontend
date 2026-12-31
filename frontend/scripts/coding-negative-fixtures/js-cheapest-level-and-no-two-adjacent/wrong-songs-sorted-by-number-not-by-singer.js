// Wrong: sorts the songs by the number of songs of their singer, and mixes two singers with the same number
// Fails: never plays two songs of the same singer one after the other
// Fails: begins with the chosen song, wherever it stands in the list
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
  const rest = songs.filter(s => s.id !== firstId);
  const count = {};
  for (const s of rest) count[s.singer] = (count[s.singer] ?? 0) + 1;
  const places = rest.length;
  for (const singer of Object.keys(count)) {
    const limit = singer === first.singer ? Math.floor(places / 2) : Math.ceil(places / 2);
    if (count[singer] > limit) return null;
  }
  // the first singer last, the others by their number of songs
  rest.sort((a, b) => (a.singer === first.singer) - (b.singer === first.singer) || count[b.singer] - count[a.singer]);
  const order = [firstId];
  let place = 1;
  for (const s of rest) {
    order[place] = s.id;
    place += 2;
    if (place > places) place = 2;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
