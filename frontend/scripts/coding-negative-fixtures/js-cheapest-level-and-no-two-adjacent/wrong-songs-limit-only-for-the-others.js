// Wrong: checks the number of songs only for the other singers, so it tries every order when the first singer has too many
// Fails: orderSongs returns null in time when up to 500 songs have no right order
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
  let firstSinger;
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) firstSinger = singer;
    else groups.get(singer).push(id);
  }
  for (const [singer, ids] of groups) if (singer !== firstSinger && ids.length > songs.length / 2) return null;
  const order = [firstId];
  const go = last => {
    if (order.length === songs.length) return true;
    const choice = [...groups].filter(([singer, ids]) => singer !== last && ids.length > 0).sort((a, b) => b[1].length - a[1].length);
    for (const [singer, ids] of choice) {
      order.push(ids.pop());
      if (go(singer)) return true;
      ids.push(order.pop());
    }
    return false;
  };
  return go(firstSinger) ? order : null;
}

const party = { levelTables, orderSongs };
export default party;
