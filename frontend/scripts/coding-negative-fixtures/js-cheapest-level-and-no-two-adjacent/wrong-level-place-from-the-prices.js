// Wrong: finds the place of the right table with one formula, which is one place too far when several heights cost the same
// Fails: uses the right price for each direction
// Fails: returns the lowest height when several heights cost the same
// Fails: agrees with a search through all heights for 50 short lists
// Fails: levelTables gives the right answer in time when many heights are equal
const costOf = (list, level, downPrice, upPrice) => {
  let cost = 0;
  for (const height of list) cost += height > level ? (height - level) * downPrice : (level - height) * upPrice;
  return cost;
};

function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  const place = Math.min(sorted.length - 1, Math.floor((sorted.length * downPrice) / (downPrice + upPrice || 1)));
  return { height: sorted[place], cost: costOf(sorted, sorted[place], downPrice, upPrice) };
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
