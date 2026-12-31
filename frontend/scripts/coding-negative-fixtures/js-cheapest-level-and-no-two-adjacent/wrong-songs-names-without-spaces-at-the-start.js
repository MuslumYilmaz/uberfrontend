// Wrong: takes the spaces at the start of a name away
// Fails: takes the name of every singer as it is written
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  let i = 0;
  while ((i + 1) * (downPrice + upPrice) < sorted.length * downPrice) i += 1;
  const height = sorted[i];
  let cost = 0;
  for (const now of sorted) cost += now > height ? (now - height) * downPrice : (height - now) * upPrice;
  return { height, cost };
}

function orderSongs(songs, firstId) {
  const groups = new Map();
  let last = null;
  for (const song of songs) {
    const singer = song.singer.trimStart();
    if (!groups.has(singer)) groups.set(singer, []);
    if (song.id === firstId) last = singer;
    else groups.get(singer).push(song.id);
  }

  const order = [firstId];
  while (order.length < songs.length) {
    let next = null;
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
