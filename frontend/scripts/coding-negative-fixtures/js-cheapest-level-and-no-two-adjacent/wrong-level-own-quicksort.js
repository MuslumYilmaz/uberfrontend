// Wrong: sorts with a quicksort that takes the first entry as pivot, which fails for sorted lists and for equal heights
// Fails: levelTables gives the right answer in time for up to 60,000 tables
// Fails: levelTables gives the right answer in time when many heights are equal
const quickSort = list => {
  if (list.length < 2) return [...list];
  const [pivot, ...rest] = list;
  return [...quickSort(rest.filter(x => x < pivot)), pivot, ...quickSort(rest.filter(x => x >= pivot))];
};

function levelTables(heights, downPrice, upPrice) {
  const sorted = quickSort(heights);
  let up = 0;
  let down = sorted.reduce((s, h) => s + h - sorted[0], 0);
  let best = { height: sorted[0], cost: down * downPrice };
  for (let i = 1; i < sorted.length; i += 1) {
    const rise = sorted[i] - sorted[i - 1];
    up += rise * i;
    down -= rise * (sorted.length - i);
    const cost = down * downPrice + up * upPrice;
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
