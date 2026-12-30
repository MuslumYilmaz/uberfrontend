// Wrong: goes over the whole street once for each color that has more doors than the best photo, which takes too long with thousands of colors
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
  const total = new Map();
  for (const color of street) total.set(color, (total.get(color) ?? 0) + 1);
  let best = null;
  for (const [color, count] of total) {
    if (best && count <= best.doors) continue;
    const sizes = [];
    let doors = 0;
    street.forEach((door, house) => {
      if (door !== color) return;
      if (street[house - 1] === color) sizes[sizes.length - 1] += 1;
      else {
        sizes.push(1);
        if (sizes.length > gaps + 1) doors -= sizes[sizes.length - gaps - 2];
      }
      doors += 1;
      if (!best || doors > best.doors) best = { color, doors };
    });
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
