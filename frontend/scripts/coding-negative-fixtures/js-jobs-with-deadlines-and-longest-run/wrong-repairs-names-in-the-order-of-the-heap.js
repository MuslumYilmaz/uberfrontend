// Wrong: returns the names as they stand in the heap
// Fails: accepts every repair when there is time for all of them
// Fails: puts the names in an order in which every repair is finished in time
// Fails: closes as early as possible with this number of repairs
// Fails: accepts a repair that is finished exactly at its last hour
// Fails: works with small and large numbers in one list
// Fails: returns every name as it is written
// Fails: agrees with a search through all orders for 500 short lists
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours

function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const heap = [];
  let closing = 0;
  for (const repair of byLastHour) {
    heap.push(repair);
    for (let place = heap.length - 1; place > 0;) {
      const parent = (place - 1) >> 1;
      if (heap[parent].hours >= heap[place].hours) break;
      [heap[place], heap[parent]] = [heap[parent], heap[place]];
      place = parent;
    }
    closing += repair.hours;
    if (closing > repair.readyBy) {
      closing -= heap[0].hours;
      const last = heap.pop();
      if (heap.length > 0) heap[0] = last;
      for (let place = 0; ;) {
        let most = place;
        for (const child of [2 * place + 1, 2 * place + 2]) {
          if (child < heap.length && heap[child].hours > heap[most].hours) most = child;
        }
        if (most === place) break;
        [heap[place], heap[most]] = [heap[most], heap[place]];
        place = most;
      }
    }
  }
  return heap.map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const groups = new Map(); // color -> the sizes of its groups, from left to right
  let start = 0;
  while (start < street.length) {
    const color = street[start];
    let end = start + 1;
    while (street[end] === color) end += 1;
    const sizes = groups.get(color) ?? [];
    sizes.push(end - start);
    groups.set(color, sizes);
    start = end;
  }

  let best = null;
  for (const [color, sizes] of groups) {
    let doors = 0; // the doors in the last gaps + 1 groups, or in all groups when there are fewer
    for (let i = 0; i < sizes.length; i += 1) {
      doors += sizes[i];
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (best === null || doors > best.doors) best = { color, doors };
    }
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
