// Wrong: begins the search at height 0 and not at the lowest table, so free steps down lead below all tables
// Fails: works when steps in one direction cost nothing, or in both
// Fails: agrees with a search through all heights for 50 short lists
const costOf = (list, level, downPrice, upPrice) => {
  let cost = 0;
  for (const height of list) cost += height > level ? (height - level) * downPrice : (level - height) * upPrice;
  return cost;
};

function levelTables(heights, downPrice, upPrice) {
  let low = 0;
  let high = heights.reduce((a, b) => Math.max(a, b));
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (costOf(heights, middle, downPrice, upPrice) <= costOf(heights, middle + 1, downPrice, upPrice)) high = middle;
    else low = middle + 1;
  }
  return { height: low, cost: costOf(heights, low, downPrice, upPrice) };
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
