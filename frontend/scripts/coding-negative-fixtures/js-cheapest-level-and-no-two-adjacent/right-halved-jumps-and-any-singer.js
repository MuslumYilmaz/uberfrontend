// Right: goes up in jumps that get smaller, and takes any other singer while no singer has more than half of the songs that are left.
const costAt = (heights, h, d, u) => {
  let c = 0;
  for (const x of heights) c += x > h ? (x - h) * d : (h - x) * u;
  return c;
};

function levelTables(heights, downPrice, upPrice) {
  let low = Infinity,
    high = -1;
  for (const h of heights) {
    if (h < low) low = h;
    if (h > high) high = h;
  }
  const cost = h => costAt(heights, h, downPrice, upPrice);
  let height = low,
    now = cost(low);
  for (let step = 2 ** 19; step >= 1; step /= 2) {
    // go on while the last step of the jump still made it cheaper
    if (height + step <= high && cost(height + step) < cost(height + step - 1)) {
      height += step;
      now = cost(height);
    }
  }
  return { height, cost: now };
}

function orderSongs(songs, firstId) {
  const groups = new Map();
  let firstSinger;
  for (const { id, singer } of songs) {
    if (!groups.has(singer)) groups.set(singer, []);
    if (id === firstId) firstSinger = singer;
    else groups.get(singer).push(id);
  }
  let left = songs.length - 1;
  for (const [singer, ids] of groups) if (ids.length > (singer === firstSinger ? Math.floor(left / 2) : Math.ceil(left / 2))) return null;
  const order = [firstId];
  let last = firstSinger;
  for (; left > 0; left -= 1) {
    let next;
    for (const [singer, ids] of groups) {
      if (singer === last || ids.length === 0) continue;
      if (next === undefined || ids.length * 2 > left) next = singer;
    }
    order.push(groups.get(next).shift());
    last = next;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
