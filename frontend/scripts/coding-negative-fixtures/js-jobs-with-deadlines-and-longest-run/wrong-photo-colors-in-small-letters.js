// Wrong: changes all colors to small letters first, so Red and red are one color
// Fails: takes every color as it is written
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
  const colors = street.map((color) => color.trim().toLowerCase());
  const groups = new Map();
  colors.forEach((color, house) => {
    const sizes = groups.get(color) ?? [];
    groups.set(color, sizes);
    if (colors[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  let best = null;
  for (const [color, sizes] of groups) {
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
