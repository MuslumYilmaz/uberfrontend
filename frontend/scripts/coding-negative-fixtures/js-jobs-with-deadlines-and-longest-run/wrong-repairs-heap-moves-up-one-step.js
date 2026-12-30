// Wrong: a heap in which a new repair moves up by one step at most
// Fails: agrees with a search through all orders for 500 short lists
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours
// Fails: chooseRepairs gives a right answer in time when 1,500 repairs have the same last hour

function push(heap, repair) {
  heap.push(repair);
  const place = heap.length - 1;
  const parent = (place - 1) >> 1;
  if (place > 0 && heap[parent].hours < repair.hours) [heap[place], heap[parent]] = [heap[parent], repair];
}

function pop(heap) {
  const longest = heap[0];
  const last = heap.pop();
  if (heap.length === 0) return longest;
  heap[0] = last;
  let place = 0;
  while (true) {
    let most = place;
    for (const child of [2 * place + 1, 2 * place + 2]) {
      if (child < heap.length && heap[child].hours > heap[most].hours) most = child;
    }
    if (most === place) return longest;
    [heap[place], heap[most]] = [heap[most], heap[place]];
    place = most;
  }
}

function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const heap = [];
  const givenBack = new Set();
  let closing = 0;
  for (const repair of byLastHour) {
    push(heap, repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      const longest = pop(heap);
      closing -= longest.hours;
      givenBack.add(longest);
    }
  }
  return byLastHour.filter((repair) => !givenBack.has(repair)).map((repair) => repair.name);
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
