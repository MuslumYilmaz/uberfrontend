// Wrong: takes the doors out of the array of the caller, one by one
// Fails: does not change the street
// Fails: bestPhoto gives the right photo in time when two colors take turns
// Fails: bestPhoto gives the right photo in time for 12,500 colors
// Fails: bestPhoto gives the right photo in time when all doors have the same color
function chooseRepairs(repairs) {
  // The copy keeps the list of the caller as it is.
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const accepted = []; // in the order of the work
  let closing = 0; // the hour at which the last accepted repair is finished
  for (const repair of byLastHour) {
    accepted.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      // The new repair is late. Give back the longest one, because it frees the most hours.
      let longest = 0;
      for (let i = 1; i < accepted.length; i += 1) {
        if (accepted[i].hours > accepted[longest].hours) longest = i;
      }
      closing -= accepted[longest].hours;
      accepted.splice(longest, 1);
    }
  }
  return accepted.map((repair) => repair.name);
}


function bestPhoto(street, gaps) {
  const groups = new Map();
  let last = null;
  while (street.length > 0) {
    const color = street.shift();
    if (!groups.has(color)) groups.set(color, []);
    const sizes = groups.get(color);
    if (color === last) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
    last = color;
  }
  let best = null;
  for (const [color, sizes] of groups) {
    let doors = 0;
    sizes.forEach((size, i) => {
      doors += size;
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (best === null || doors > best.doors) best = { color, doors };
    });
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
