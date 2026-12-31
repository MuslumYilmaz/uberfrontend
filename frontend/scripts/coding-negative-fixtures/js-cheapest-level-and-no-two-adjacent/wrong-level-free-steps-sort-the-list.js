// Wrong: sorts the list of the caller when one direction is free
// Fails: works when steps in one direction cost nothing, or in both
// Fails: agrees with a search through all heights for 50 short lists
function levelTables(heights, downPrice, upPrice) {
  // free in one direction: everything goes there
  if (downPrice === 0) return { height: heights.sort((a, b) => a - b)[0], cost: 0 };
  if (upPrice === 0) return { height: heights.sort((a, b) => b - a)[0], cost: 0 };
  const sorted = [...heights].sort((a, b) => a - b);
  let best = { height: sorted[0], cost: Infinity },
    up = 0,
    down = sorted.reduce((s, h) => s + h - sorted[0], 0);
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0) {
      const rise = sorted[i] - sorted[i - 1];
      up += rise * i;
      down -= rise * (sorted.length - i);
    }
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
