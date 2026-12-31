// Right: counts the tables for every possible height and walks over all heights, and counts the songs that are left again in every round.
function levelTables(heights, downPrice, upPrice) {
  let low = Infinity;
  let high = -Infinity;
  for (const height of heights) {
    if (height < low) low = height;
    if (height > high) high = height;
  }
  const tables = new Uint32Array(high - low + 1);
  let cost = 0;
  for (const height of heights) {
    tables[height - low] += 1;
    cost += (height - low) * downPrice;
  }
  let best = { height: low, cost };
  let below = 0;
  for (let height = low + 1; height <= high; height += 1) {
    below += tables[height - 1 - low];
    cost += below * upPrice - (heights.length - below) * downPrice;
    if (cost < best.cost) best = { height, cost };
  }
  return best;
}

function orderSongs(songs, firstId) {
  let left = songs.filter((song) => song.id !== firstId);
  let last = songs.find((song) => song.id === firstId);
  const order = [firstId];
  while (left.length > 0) {
    const counts = new Map();
    for (const song of left) counts.set(song.singer, (counts.get(song.singer) ?? 0) + 1);
    counts.delete(last.singer);
    if (counts.size === 0) return null;
    const [singer] = [...counts].reduce((a, b) => (b[1] > a[1] ? b : a));
    last = left.find((song) => song.singer === singer);
    order.push(last.id);
    const played = last;
    left = left.filter((song) => song !== played);
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
