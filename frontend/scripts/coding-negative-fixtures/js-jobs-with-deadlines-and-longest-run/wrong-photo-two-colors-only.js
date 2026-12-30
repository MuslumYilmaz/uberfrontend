// Wrong: looks only at the color with the most doors and at the color with the longest group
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
  if (street.length === 0) return null;
  const groups = new Map();
  street.forEach((color, house) => {
    const sizes = groups.get(color) ?? [];
    groups.set(color, sizes);
    if (street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  const sum = ([, sizes]) => sizes.reduce((a, b) => a + b);
  const longest = ([, sizes]) => sizes.reduce((a, b) => Math.max(a, b));
  const all = [...groups];
  const chosen = [sum, longest].map((value) => all.reduce((a, b) => (value(b) > value(a) ? b : a)));
  let best = null;
  for (const [color, sizes] of chosen) {
    let doors = 0;
    sizes.forEach((size, i) => {
      doors += size;
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (!best || doors > best.doors) best = { color, doors };
    });
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
