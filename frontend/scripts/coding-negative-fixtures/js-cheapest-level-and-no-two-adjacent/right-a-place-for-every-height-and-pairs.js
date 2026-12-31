// Right: uses a list with a place for each of the 1,000,001 heights, and plays the songs of the two largest groups in pairs.
function levelTables(heights, downPrice, upPrice) {
  const MAX = 1000000;
  const tables = new Array(MAX + 1).fill(0);
  let lowest = MAX,
    highest = 0,
    down = 0;
  for (const h of heights) {
    tables[h] += 1;
    down += h;
    if (h < lowest) lowest = h;
    if (h > highest) highest = h;
  }
  let below = 0,
    up = 0,
    best = null;
  for (let h = 0; h <= MAX; h += 1) {
    if (h > 0) {
      up += below;
      down -= heights.length - below;
    }
    below += tables[h];
    if (h < lowest || h > highest) continue;
    const cost = down * downPrice + up * upPrice;
    if (best === null || cost < best.cost) best = { height: h, cost };
  }
  return best;
}

function orderSongs(songs, firstId) {
  const groups = new Map();
  let firstSinger;
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) firstSinger = singer;
    else groups.get(singer).push(id);
  }
  const order = [firstId];
  let last = firstSinger;
  while (order.length < songs.length) {
    const [a, b] = [...groups].sort((x, y) => y[1].length - x[1].length);
    let pair = b && b[1].length ? [a, b] : [a];
    if (a[0] === last) pair.reverse();
    if (pair[0][0] === last || pair.length === 1 && a[1].length > 1) return null;
    for (const [singer, ids] of pair) {
      order.push(ids.pop());
      last = singer;
    }
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
