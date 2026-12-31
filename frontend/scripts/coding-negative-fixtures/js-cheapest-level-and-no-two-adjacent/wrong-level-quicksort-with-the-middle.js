// Wrong: sorts with a quicksort that takes the entry in the middle as pivot, which fails when many heights are equal
// Fails: levelTables gives the right answer in time when many heights are equal
const quickSort = list => {
  if (list.length < 2) return [...list];
  const middle = Math.floor(list.length / 2);
  const pivot = list[middle];
  const left = [],
    right = [];
  list.forEach((x, i) => {
    if (i !== middle) (x < pivot ? left : right).push(x);
  });
  return [...quickSort(left), pivot, ...quickSort(right)];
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
