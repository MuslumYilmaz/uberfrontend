// Wrong: uses gaps || 1, so 0 allows one interruption
// Fails: finds the most doors next to each other when no interruption is allowed
// Fails: allows as many interruptions as gaps says, and no more
// Fails: compares all colors of the street
// Fails: finds the best photo at each end of the street
// Fails: takes every color as it is written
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
  const allowed = gaps || 1;
  const groups = new Map();
  street.forEach((color, house) => {
    if (!groups.has(color)) groups.set(color, []);
    const sizes = groups.get(color);
    if (house > 0 && street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  let best = null;
  for (const [color, sizes] of groups) {
    let doors = 0;
    sizes.forEach((size, i) => {
      doors += size;
      if (i > allowed) doors -= sizes[i - allowed - 1];
      if (best === null || doors > best.doors) best = { color, doors };
    });
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
