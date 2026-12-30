// Wrong: the loop ends one repair too early
// Fails: accepts every repair when there is time for all of them
// Fails: puts the names in an order in which every repair is finished in time
// Fails: accepts as many repairs as possible
// Fails: closes as early as possible with this number of repairs
// Fails: accepts a repair that is finished exactly at its last hour
// Fails: leaves out a repair that takes more hours than it has
// Fails: works with repairs that have the same last hour
// Fails: works with repairs that take the same number of hours
// Fails: works with small and large numbers in one list
// Fails: returns every name as it is written
// Fails: agrees with a search through all orders for 500 short lists
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours
// Fails: chooseRepairs gives a right answer in time when 1,500 repairs have the same last hour

function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const accepted = [];
  let closing = 0;
  for (let i = 0; i < byLastHour.length - 1; i += 1) {
    accepted.push(byLastHour[i]);
    closing += byLastHour[i].hours;
    if (closing > byLastHour[i].readyBy) {
      let longest = 0;
      accepted.forEach((other, j) => {
        if (other.hours > accepted[longest].hours) longest = j;
      });
      closing -= accepted[longest].hours;
      accepted.splice(longest, 1);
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
