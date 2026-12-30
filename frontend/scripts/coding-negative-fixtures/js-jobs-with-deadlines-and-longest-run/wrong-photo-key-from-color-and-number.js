// Wrong: joins the color and the number of the group to one key, so group 11 of gray 1 and group 1 of gray 11 get mixed up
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
  const groups = new Map(); // color -> number of its groups
  const doorsOf = new Map(); // color -> number of its doors
  const before = new Map(); // color and number of the group -> doors in front of it
  let best = null;
  street.forEach((color, house) => {
    const seen = doorsOf.get(color) ?? 0;
    if (street[house - 1] !== color) {
      groups.set(color, (groups.get(color) ?? 0) + 1);
      before.set(color + groups.get(color), seen);
    }
    doorsOf.set(color, seen + 1);
    const first = Math.max(1, groups.get(color) - gaps);
    const doors = seen + 1 - before.get(color + first);
    if (!best || doors > best.doors) best = { color, doors };
  });
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
