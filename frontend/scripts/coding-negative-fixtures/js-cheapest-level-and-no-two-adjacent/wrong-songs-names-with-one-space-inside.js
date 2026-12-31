// Wrong: makes one space out of two inside a name
// Fails: takes the name of every singer as it is written
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  let stepsUp = 0;
  let stepsDown = 0;
  for (const height of sorted) stepsDown += height - sorted[0];
  let best = { height: sorted[0], cost: stepsDown * downPrice };
  for (let i = 1; i < sorted.length; i += 1) {
    const rise = sorted[i] - sorted[i - 1];
    stepsUp += rise * i;
    stepsDown -= rise * (sorted.length - i);
    const cost = stepsDown * downPrice + stepsUp * upPrice;
    if (cost < best.cost) best = { height: sorted[i], cost };
  }
  return best;
}

function orderSongs(songs, firstId) {
  const groups = new Map();
  let last = null;
  for (const { id, singer } of songs) {
    const name = singer.replace(/\s+/g, ' '); // wrong: changes the name
    if (!groups.has(name)) groups.set(name, []);
    if (id === firstId) last = name;
    else groups.get(name).push(id);
  }
  const order = [firstId];
  while (order.length < songs.length) {
    let next = null;
    let most = 0;
    for (const [name, ids] of groups) {
      if (name !== last && ids.length > most) {
        next = name;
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
