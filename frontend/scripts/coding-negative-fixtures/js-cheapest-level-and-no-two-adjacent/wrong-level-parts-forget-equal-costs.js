// Wrong: cuts the range in three parts and goes up when both costs are equal, so it can return a higher one of the equal heights
// Fails: uses the right price for each direction
// Fails: returns the lowest height when several heights cost the same
// Fails: works when steps in one direction cost nothing, or in both
// Fails: agrees with a search through all heights for 50 short lists
// Fails: levelTables gives the right answer in time when many heights are equal
const costOf = (list, level, downPrice, upPrice) => {
  let cost = 0;
  for (const height of list) cost += height > level ? (height - level) * downPrice : (level - height) * upPrice;
  return cost;
};

function levelTables(heights, downPrice, upPrice) {
  let low = heights.reduce((a, b) => Math.min(a, b));
  let high = heights.reduce((a, b) => Math.max(a, b));
  while (high - low > 2) {
    const third = Math.floor((high - low) / 3);
    if (costOf(heights, low + third, downPrice, upPrice) < costOf(heights, high - third, downPrice, upPrice)) high -= third;
    else low += third;
  }
  let best = { height: low, cost: costOf(heights, low, downPrice, upPrice) };
  for (let height = low + 1; height <= high; height += 1) {
    const cost = costOf(heights, height, downPrice, upPrice);
    if (cost < best.cost) best = { height, cost };
  }
  return best;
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
