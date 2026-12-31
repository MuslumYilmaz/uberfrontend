// Wrong: halves the list of tables and compares two neighbors, so it goes the wrong way when both have the same height
// Fails: counts every table when several have the same height
// Fails: agrees with a search through all heights for 50 short lists
// Fails: levelTables gives the right answer in time when many heights are equal
const costAt = (heights, h, d, u) => {
  let c = 0;
  for (const x of heights) c += x > h ? (x - h) * d : (h - x) * u;
  return c;
};

function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  let low = 0,
    high = sorted.length - 1;
  while (low < high) {
    const middle = low + high >> 1;
    if (costAt(sorted, sorted[middle], downPrice, upPrice) <= costAt(sorted, sorted[middle + 1], downPrice, upPrice)) high = middle;
    else low = middle + 1;
  }
  return { height: sorted[low], cost: costAt(sorted, sorted[low], downPrice, upPrice) };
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
