// Right: moves the lowest and the highest tables towards each other, and puts each song at the first place where it fits.
function levelTables(heights, downPrice, upPrice) {
  // the lowest group and the highest group walk towards each other, the cheaper side moves
  const sorted = [...heights].sort((a, b) => a - b);
  let i = 0,
    j = sorted.length - 1,
    low = sorted[0],
    high = sorted[j],
    cost = 0;
  let nLow = 0,
    nHigh = 0;
  while (i <= j && sorted[i] === low) {
    i += 1;
    nLow += 1;
  }
  while (j >= i && sorted[j] === high) {
    j -= 1;
    nHigh += 1;
  }
  while (low < high) {
    if (nLow * upPrice < nHigh * downPrice) {
      const to = i <= j ? sorted[i] : high;
      cost += (to - low) * nLow * upPrice;
      low = to;
      while (i <= j && sorted[i] === low) {
        i += 1;
        nLow += 1;
      }
    } else {
      const to = i <= j ? sorted[j] : low;
      cost += (high - to) * nHigh * downPrice;
      high = to;
      while (j >= i && sorted[j] === high) {
        j -= 1;
        nHigh += 1;
      }
    }
  }
  return { height: low, cost };
}

function orderSongs(songs, firstId) {
  const order = [songs.find(s => s.id === firstId)];
  let waiting = songs.filter(s => s.id !== firstId);
  while (waiting.length > 0) {
    const later = [];
    for (const s of waiting) {
      let at = 1;
      while (at <= order.length && (order[at - 1].singer === s.singer || order[at]?.singer === s.singer)) at += 1;
      if (at > order.length) later.push(s);
      else order.splice(at, 0, s);
    }
    if (later.length === waiting.length) return null;
    waiting = later;
  }
  return order.map(s => s.id);
}

const party = { levelTables, orderSongs };
export default party;
