// Wrong: adds up the cost of all tables again for every height in the list, which is too slow for a long list
// Fails: levelTables gives the right answer in time for up to 60,000 tables
// Fails: levelTables gives the right answer in time when many heights are equal
const costOf = (list, level, downPrice, upPrice) => {
  let cost = 0;
  for (const height of list) cost += height > level ? (height - level) * downPrice : (level - height) * upPrice;
  return cost;
};

function levelTables(heights, downPrice, upPrice) {
  let best = null;
  for (const height of [...heights].sort((a, b) => a - b)) {
    const cost = heights.reduce((sum, now) => sum + costOf([now], height, downPrice, upPrice), 0);
    if (best === null || cost < best.cost) best = { height, cost };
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
