// Right: cuts the range in three parts and compares two costs, and takes the first song in the list that leaves a possible rest.
function levelTables(heights, downPrice, upPrice) {
  const costOf = (level) => {
    let cost = 0;
    for (const height of heights) cost += height > level ? (height - level) * downPrice : (level - height) * upPrice;
    return cost;
  };
  let low = heights.reduce((a, b) => Math.min(a, b));
  let high = heights.reduce((a, b) => Math.max(a, b));
  while (high - low > 2) {
    const third = Math.floor((high - low) / 3);
    if (costOf(low + third) <= costOf(high - third)) high -= third;
    else low += third;
  }
  // Between two equal costs, everything below the right one has to be looked at again.
  let best = { height: low, cost: costOf(low) };
  for (let height = low + 1; height <= high; height += 1) {
    const cost = costOf(height);
    if (cost < best.cost) best = { height, cost };
  }
  let from = heights.reduce((a, b) => Math.min(a, b));
  let to = best.height;
  while (from < to) {
    const middle = (from + to) >> 1;
    if (costOf(middle) === best.cost) to = middle;
    else from = middle + 1;
  }
  return { height: to, cost: best.cost };
}

function orderSongs(songs, firstId) {
  const left = new Map();
  for (const { singer } of songs) left.set(singer, (left.get(singer) ?? 0) + 1);
  // The singer of the song before can have half of the places that are left, rounded down, and any other singer half of them, rounded up.
  const isPossible = (places, last) => {
    for (const [singer, count] of left) if (count > (singer === last ? Math.floor(places / 2) : Math.ceil(places / 2))) return false;
    return true;
  };
  const waiting = [...songs];
  const order = [];
  let last = null;
  for (let places = songs.length - 1; places >= 0; places -= 1) {
    const at = waiting.findIndex(({ id, singer }) => {
      if (singer === last || (order.length === 0 && id !== firstId)) return false;
      left.set(singer, left.get(singer) - 1);
      const fits = isPossible(places, singer);
      if (!fits) left.set(singer, left.get(singer) + 1);
      return fits;
    });
    if (at === -1) return null;
    const [song] = waiting.splice(at, 1);
    order.push(song.id);
    last = song.singer;
  }
  return order;
}

const party = { levelTables, orderSongs };
export default party;
