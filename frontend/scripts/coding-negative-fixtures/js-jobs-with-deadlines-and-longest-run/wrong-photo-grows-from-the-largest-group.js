// Wrong: starts at the largest group of each color and always adds the larger one of the two next groups
// Fails: finds the best photo in 150 short streets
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
  street.forEach((color, house) => {
    const sizes = groups.get(color) ?? [];
    groups.set(color, sizes);
    if (street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  let best = null;
  for (const [color, sizes] of groups) {
    let left = sizes.indexOf(sizes.reduce((a, b) => Math.max(a, b)));
    let right = left;
    let doors = sizes[left];
    while (right - left < gaps && right - left + 1 < sizes.length) {
      if ((sizes[left - 1] ?? 0) >= (sizes[right + 1] ?? 0)) doors += sizes[(left -= 1)];
      else doors += sizes[(right += 1)];
    }
    if (!best || doors > best.doors) best = { color, doors };
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
