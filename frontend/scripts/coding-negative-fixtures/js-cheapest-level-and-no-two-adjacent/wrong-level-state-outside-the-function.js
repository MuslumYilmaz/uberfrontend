// Wrong: keeps the best result outside the function, so the next call still has it
// Fails: finds the cheapest height when both prices are the same
// Fails: uses the right price for each direction
// Fails: finds the cheapest height when the two prices are far apart
// Fails: returns the lowest height when several heights cost the same
// Fails: works when steps in one direction cost nothing, or in both
// Fails: works with one table, and with tables that already have the same height
// Fails: counts every table when several have the same height
// Fails: works with small and large numbers in one list
// Fails: works with tables at height 0
// Fails: gives the exact cost when it is very large
// Fails: agrees with a search through all heights for 50 short lists
// Fails: levelTables gives the right answer in time for up to 60,000 tables
// Fails: levelTables gives the right answer in time when many heights are equal
let best = null;

function levelTables(heights, downPrice, upPrice) {
  // The copy keeps the list of the caller as it is.
  const sorted = [...heights].sort((a, b) => a - b);
  const lowest = sorted[0];

  // At the lowest height, no table goes up and all the others come down.
  let stepsUp = 0;
  let stepsDown = 0;
  for (const height of sorted) stepsDown += height - lowest;
  if (best === null || stepsDown * downPrice < best.cost) best = { height: lowest, cost: stepsDown * downPrice };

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
  const groups = new Map(); // singer -> the ids of the songs that still have to be played
  let last = null; // the singer of the song that was played last
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) last = singer;
    else groups.get(singer).push(id);
  }

  const order = [firstId];
  while (order.length < songs.length) {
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
