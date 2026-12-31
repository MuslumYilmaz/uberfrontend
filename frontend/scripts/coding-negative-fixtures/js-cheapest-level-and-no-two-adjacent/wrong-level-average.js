// Wrong: takes the rounded average of the heights
// Fails: finds the cheapest height when both prices are the same
// Fails: uses the right price for each direction
// Fails: finds the cheapest height when the two prices are far apart
// Fails: returns the lowest height when several heights cost the same
// Fails: works when steps in one direction cost nothing, or in both
// Fails: counts every table when several have the same height
// Fails: works with small and large numbers in one list
// Fails: works with tables at height 0
// Fails: gives the exact cost when it is very large
// Fails: agrees with a search through all heights for 50 short lists
// Fails: levelTables gives the right answer in time for up to 60,000 tables
// Fails: levelTables gives the right answer in time when many heights are equal
const costOf = (list, level, downPrice, upPrice) => {
  let cost = 0;
  for (const height of list) cost += height > level ? (height - level) * downPrice : (level - height) * upPrice;
  return cost;
};

function levelTables(heights, downPrice, upPrice) {
  const height = Math.round(heights.reduce((sum, value) => sum + value, 0) / heights.length);
  return { height, cost: costOf(heights, height, downPrice, upPrice) };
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
