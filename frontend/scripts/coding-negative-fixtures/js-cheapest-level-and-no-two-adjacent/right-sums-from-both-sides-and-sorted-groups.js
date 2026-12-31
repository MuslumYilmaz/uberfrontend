// Right: stores the cost of all tables in front and behind for every place, and sorts the groups again in every round.
function levelTables(heights, downPrice, upPrice) {
  const sorted = heights.slice().sort((a, b) => a - b);
  const sums = [0];
  for (const height of sorted) sums.push(sums[sums.length - 1] + height);
  const total = sums[sorted.length];
  const costs = sorted.map((height, i) => {
    const up = height * i - sums[i];
    const down = total - sums[i] - height * (sorted.length - i);
    return up * upPrice + down * downPrice;
  });
  let cheapest = 0;
  costs.forEach((cost, i) => {
    if (cost < costs[cheapest]) cheapest = i;
  });
  return { height: sorted[cheapest], cost: costs[cheapest] };
}

function orderSongs(songs, firstId) {
  const bySinger = {};
  for (const song of songs) (bySinger[song.singer] ??= []).push(song.id);
  const first = songs.find((song) => song.id === firstId);
  bySinger[first.singer] = bySinger[first.singer].filter((id) => id !== firstId);
  const groups = Object.entries(bySinger).map(([singer, ids]) => ({ singer, ids }));
  const order = [firstId];
  let before = first.singer;
  for (let i = 1; i < songs.length; i += 1) {
    groups.sort((a, b) => b.ids.length - a.ids.length);
    const group = groups[0].singer === before ? groups[1] : groups[0];
    if (!group || group.ids.length === 0) return null;
    order.push(group.ids.pop());
    before = group.singer;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
