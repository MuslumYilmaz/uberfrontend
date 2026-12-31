// Wrong: begins with a best cost of 1,000,000,000,000, although a right cost can be higher
// Fails: levelTables gives the right answer in time when many heights are equal
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  let bestHeight = 0,
    bestCost = 1e12;
  let up = 0,
    down = sorted.reduce((s, h) => s + h - sorted[0], 0);
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0) {
      const rise = sorted[i] - sorted[i - 1];
      up += rise * i;
      down -= rise * (sorted.length - i);
    }
    const cost = down * downPrice + up * upPrice;
    if (cost < bestCost) {
      bestCost = cost;
      bestHeight = sorted[i];
    }
  }
  return { height: bestHeight, cost: bestCost };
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
