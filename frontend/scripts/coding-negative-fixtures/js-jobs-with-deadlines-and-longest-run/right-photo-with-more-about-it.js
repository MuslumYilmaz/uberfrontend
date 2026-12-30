// Right: the photo also says how many houses the street has, and the page does not forbid that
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

function photoOf(street, gaps) {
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

function bestPhoto(street, gaps) {
  const photo = photoOf(street, gaps);
  return photo && { ...photo, houses: street.length };
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
