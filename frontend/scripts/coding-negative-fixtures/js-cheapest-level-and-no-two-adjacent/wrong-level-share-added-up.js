// Wrong: adds up the share of each table, and the small mistakes of the additions move the place by one
// Fails: returns the lowest height when several heights cost the same
// Fails: levelTables gives the right answer in time when many heights are equal
const costAt = (heights, h, d, u) => {
  let c = 0;
  for (const x of heights) c += x > h ? (x - h) * d : (h - x) * u;
  return c;
};

function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  if (downPrice + upPrice === 0) return { height: sorted[0], cost: 0 };
  const goal = downPrice / (downPrice + upPrice);
  let share = 0;
  let height = sorted[sorted.length - 1];
  for (const h of sorted) {
    share += 1 / sorted.length;
    if (share >= goal) {
      height = h;
      break;
    }
  }
  return { height, cost: costAt(sorted, height, downPrice, upPrice) };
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
