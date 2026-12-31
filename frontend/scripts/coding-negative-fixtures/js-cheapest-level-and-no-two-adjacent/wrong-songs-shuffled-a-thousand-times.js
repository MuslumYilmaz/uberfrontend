// Wrong: shuffles the list until it is right and gives up after a thousand times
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
  const others = songs.filter((song) => song.id !== firstId);
  let seed = 7;
  for (let round = 0; round < 1000; round += 1) {
    const order = [songs.find((song) => song.id === firstId), ...others];
    for (let i = order.length - 1; i > 1; i -= 1) {
      seed = (seed * 48271) % 2147483647;
      const j = 1 + (seed % i);
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.every((song, i) => i === 0 || song.singer !== order[i - 1].singer)) return order.map((song) => song.id);
  }
  return null;
}

const party = { levelTables, orderSongs };
export default party;
