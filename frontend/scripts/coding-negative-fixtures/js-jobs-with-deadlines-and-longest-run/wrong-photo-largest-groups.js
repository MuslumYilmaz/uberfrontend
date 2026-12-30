// Wrong: adds the largest groups of a color, wherever they are, and not groups that follow each other
// Fails: allows as many interruptions as gaps says, and no more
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
    if (!groups.has(color)) groups.set(color, []);
    const sizes = groups.get(color);
    if (house > 0 && street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  let best = null;
  for (const [color, sizes] of groups) {
    const largest = [...sizes].sort((a, b) => b - a).slice(0, gaps + 1);
    const doors = largest.reduce((sum, size) => sum + size, 0);
    if (best === null || doors > best.doors) best = { color, doors };
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
