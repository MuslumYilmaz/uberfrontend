// Wrong: checks when a repair starts and not when it is finished
// Fails: accepts as many repairs as possible
// Fails: closes as early as possible with this number of repairs
// Fails: leaves out a repair that takes more hours than it has
// Fails: works with repairs that have the same last hour
// Fails: works with repairs that take the same number of hours
// Fails: returns an empty list when no repair can be finished in time
// Fails: works with small and large numbers in one list
// Fails: returns every name as it is written
// Fails: agrees with a search through all orders for 500 short lists
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours
// Fails: chooseRepairs gives a right answer in time when 1,500 repairs have the same last hour

function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const names = [];
  let hour = 0;
  for (const repair of byLastHour) {
    if (hour > repair.readyBy) continue;
    names.push(repair.name);
    hour += repair.hours;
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
