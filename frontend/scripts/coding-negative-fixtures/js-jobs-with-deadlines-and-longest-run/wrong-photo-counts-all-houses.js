// Wrong: returns the length of the photo, so houses with other colors count too
// Fails: counts the doors on both sides of an interruption
// Fails: counts several houses next to each other as one interruption
// Fails: counts them as one interruption also when they have different colors
// Fails: allows as many interruptions as gaps says, and no more
// Fails: compares all colors of the street
// Fails: finds the best photo at each end of the street
// Fails: works when gaps is larger than the number of interruptions
// Fails: takes every color as it is written
// Fails: finds the best photo in 150 short streets
// Fails: bestPhoto gives the right photo in time when two colors take turns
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
  let best = null;
  const groups = new Map();
  street.forEach((color, house) => {
    if (!groups.has(color)) groups.set(color, []);
    const list = groups.get(color);
    if (house > 0 && street[house - 1] === color) list[list.length - 1].end = house;
    else list.push({ start: house, end: house });
    const first = list[Math.max(0, list.length - 1 - gaps)];
    const doors = house - first.start + 1;
    if (best === null || doors > best.doors) best = { color, doors };
  });
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
