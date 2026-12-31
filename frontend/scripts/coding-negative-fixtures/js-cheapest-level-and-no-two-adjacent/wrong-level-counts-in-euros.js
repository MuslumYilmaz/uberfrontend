// Wrong: divides the prices by 100, and the rounding makes two equal costs different
// Fails: returns the lowest height when several heights cost the same
// Fails: agrees with a search through all heights for 50 short lists
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  const downEuro = downPrice / 100,
    upEuro = upPrice / 100;
  let up = 0,
    down = sorted.reduce((s, h) => s + h - sorted[0], 0);
  let best = { height: sorted[0], cost: down * downEuro };
  for (let i = 1; i < sorted.length; i += 1) {
    const rise = sorted[i] - sorted[i - 1];
    up += rise * i;
    down -= rise * (sorted.length - i);
    const cost = down * downEuro + up * upEuro;
    if (cost < best.cost) best = { height: sorted[i], cost };
  }
  return { height: best.height, cost: Math.round(best.cost * 100) };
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
