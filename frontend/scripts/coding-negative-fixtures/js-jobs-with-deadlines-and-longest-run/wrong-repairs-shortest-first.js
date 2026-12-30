// Wrong: does the shortest repairs first and accepts those that still fit
// Fails: puts the names in an order in which every repair is finished in time
// Fails: accepts as many repairs as possible
// Fails: accepts a repair that is finished exactly at its last hour
// Fails: agrees with a search through all orders for 500 short lists
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours

function chooseRepairs(repairs) {
  const byHours = [...repairs].sort((a, b) => a.hours - b.hours);
  const names = [];
  let closing = 0;
  for (const { name, hours, readyBy } of byHours) {
    if (closing + hours > readyBy) continue;
    names.push(name);
    closing += hours;
  }
  return names;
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
