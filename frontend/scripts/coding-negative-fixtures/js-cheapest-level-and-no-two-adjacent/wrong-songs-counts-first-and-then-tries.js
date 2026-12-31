// Wrong: knows at once when there is no order, but then tries the singers in the order of the list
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
  const groups = new Map();
  let firstSinger;
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) firstSinger = singer;
    else groups.get(singer).push(id);
  }

  // Say at once when there is no order.
  const places = songs.length - 1;
  for (const [singer, ids] of groups) {
    const limit = singer === firstSinger ? Math.floor(places / 2) : Math.ceil(places / 2);
    if (ids.length > limit) return null;
  }

  const order = [firstId];
  const search = (last) => {
    if (order.length === songs.length) return true;
    for (const [singer, ids] of groups) {
      if (singer === last || ids.length === 0) continue;
      order.push(ids.pop());
      if (search(singer)) return true;
      ids.push(order.pop());
    }
    return false;
  };

  return search(firstSinger) ? order : null;
}

export default { levelTables, orderSongs };
