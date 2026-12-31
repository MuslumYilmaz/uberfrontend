// Wrong: fills every second place with the largest group first, but leaves the songs of the others in the order of the list
// Fails: never plays two songs of the same singer one after the other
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
  const groups = new Map();
  let firstSinger;
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) firstSinger = singer;
    else groups.get(singer).push(id);
  }
  // fills every second place, only the largest group is moved to the front, the rest stays in list order (not grouped)
  const n = songs.length;
  let big = null;
  for (const [s, ids] of groups) if (s !== firstSinger && (big === null || ids.length > groups.get(big).length)) big = s;
  const line = [...songs.filter(s => s.id !== firstId && s.singer === big), ...songs.filter(s => s.id !== firstId && s.singer !== big && s.singer !== firstSinger), ...songs.filter(s => s.id !== firstId && s.singer === firstSinger)];
  const out = [songs.find(s => s.id === firstId)];
  let place = 1;
  for (const s of line) {
    out[place] = s;
    place += 2;
    if (place >= n) place = 2;
  }
  for (let i = 1; i < n; i += 1) if (out[i].singer === out[i - 1].singer) return null;
  return out.map(s => s.id);
}

const party = { levelTables, orderSongs };
export default party;
