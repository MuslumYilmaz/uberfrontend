// Wrong: looks ahead only for the other singers, so it tries far too much when the first singer has half of the songs
// Fails: orderSongs finds an order in time for up to 500 songs
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  const total = downPrice + upPrice;
  const index = total === 0 ? 0 : Math.max(0, Math.ceil((sorted.length * downPrice) / total) - 1);
  const height = sorted[index];
  let cost = 0;
  for (const now of sorted) cost += now > height ? (now - height) * downPrice : (height - now) * upPrice;
  return { height, cost };
}

function orderSongs(songs, firstId) {
  const first = songs.find((song) => song.id === firstId);
  const rest = songs.filter((song) => song !== first);
  const left = new Map();
  for (const { singer } of rest) left.set(singer, (left.get(singer) ?? 0) + 1);
  for (const [singer, count] of left) {
    const limit = singer === first.singer ? Math.floor(rest.length / 2) : Math.ceil(rest.length / 2);
    if (count > limit) return null;
  }

  const used = new Set();
  const order = [firstId];
  const place = (last) => {
    const open = rest.length - used.size;
    if (open === 0) return true;
    for (const song of rest) {
      if (used.has(song) || song.singer === last) continue;
      used.add(song);
      order.push(song.id);
      left.set(song.singer, left.get(song.singer) - 1);
      const fits = [...left].every(([singer, count]) => singer === first.singer || count <= Math.ceil((open - 1) / 2));
      if (fits && place(song.singer)) return true;
      left.set(song.singer, left.get(song.singer) + 1);
      order.pop();
      used.delete(song);
    }
    return false;
  };
  return place(first.singer) ? order : null;
}

const party = { levelTables, orderSongs };
export default party;
