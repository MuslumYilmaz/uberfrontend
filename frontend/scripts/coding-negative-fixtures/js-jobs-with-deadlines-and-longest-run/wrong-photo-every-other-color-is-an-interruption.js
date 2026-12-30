// Wrong: starts a new interruption when the color changes inside of it
// Fails: counts several houses next to each other as one interruption
// Fails: counts them as one interruption also when they have different colors
// Fails: takes every color as it is written
// Fails: finds the best photo in 150 short streets
// Fails: bestPhoto gives the right photo in time for 12,500 colors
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
  const runs = [];
  for (const color of street) {
    const last = runs[runs.length - 1];
    if (last && last.color === color) last.size += 1;
    else runs.push({ color, size: 1 });
  }
  let best = null;
  runs.forEach(({ color }, start) => {
    let doors = 0;
    let interruptions = 0;
    for (let i = start; i < runs.length && interruptions <= gaps; i += 1) {
      if (runs[i].color === color) doors += runs[i].size;
      else interruptions += 1;
    }
    if (best === null || doors > best.doors) best = { color, doors };
  });
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
