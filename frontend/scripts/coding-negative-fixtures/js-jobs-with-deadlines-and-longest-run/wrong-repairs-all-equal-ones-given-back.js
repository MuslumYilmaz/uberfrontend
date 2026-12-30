// Wrong: gives back every repair that takes as long as the longest one
// Fails: works with repairs that take the same number of hours
// Fails: agrees with a search through all orders for 500 short lists
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours

function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  let accepted = [];
  let closing = 0;
  for (const repair of byLastHour) {
    accepted.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      const most = Math.max(...accepted.map((other) => other.hours));
      accepted = accepted.filter((other) => other.hours !== most);
      closing = accepted.reduce((sum, other) => sum + other.hours, 0);
    }
  }
  return accepted.map((repair) => repair.name);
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
