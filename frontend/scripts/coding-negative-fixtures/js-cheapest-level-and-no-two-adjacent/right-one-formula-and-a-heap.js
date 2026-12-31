// Right: finds the place of the table with one formula, and keeps the singers in a heap, with the last one outside.
function levelTables(heights, downPrice, upPrice) {
  const sorted = [...heights].sort((a, b) => a - b);
  // With a free direction, the place is the first or the last one.
  const place = downPrice === 0 ? 0 : Math.ceil((sorted.length * downPrice) / (downPrice + upPrice)) - 1;
  const height = sorted[place];
  const cost = sorted.reduce((sum, now) => sum + (now > height ? (now - height) * downPrice : (height - now) * upPrice), 0);
  return { height, cost };
}

function orderSongs(songs, firstId) {
  const heap = [];
  const push = (group) => {
    let at = heap.push(group) - 1;
    while (at > 0) {
      const parent = Math.floor((at - 1) / 2);
      if (heap[parent].ids.length >= heap[at].ids.length) break;
      [heap[parent], heap[at]] = [heap[at], heap[parent]];
      at = parent;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length === 0) return top;
    heap[0] = last;
    let at = 0;
    while (true) {
      let largest = at;
      for (const child of [2 * at + 1, 2 * at + 2]) {
        if (child < heap.length && heap[child].ids.length > heap[largest].ids.length) largest = child;
      }
      if (largest === at) return top;
      [heap[largest], heap[at]] = [heap[at], heap[largest]];
      at = largest;
    }
  };

  const groups = new Map();
  for (const song of songs) {
    if (!groups.has(song.singer)) groups.set(song.singer, { ids: [] });
    if (song.id !== firstId) groups.get(song.singer).ids.push(song.id);
  }
  let outside = groups.get(songs.find((song) => song.id === firstId).singer);
  for (const group of groups.values()) if (group !== outside) push(group);
  const order = [firstId];
  while (heap.length > 0) {
    const group = pop();
    if (group.ids.length === 0) continue;
    order.push(group.ids.shift());
    push(outside);
    outside = group;
  }
  return order.length === songs.length ? order : null;
}

const party = { levelTables, orderSongs };
export default party;
