// Wrong: looks only at the color that comes most often in the whole street
// Fails: finds the most doors next to each other when no interruption is allowed
// Fails: compares all colors of the street
// Fails: finds the best photo at each end of the street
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
  if (street.length === 0) return null;
  const counts = new Map();
  for (const color of street) counts.set(color, (counts.get(color) ?? 0) + 1);
  const [color] = [...counts].reduce((most, entry) => (entry[1] > most[1] ? entry : most));
  const sizes = [];
  street.forEach((door, house) => {
    if (door !== color) return;
    if (house > 0 && street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  let doors = 0;
  let most = 0;
  sizes.forEach((size, i) => {
    doors += size;
    if (i > gaps) doors -= sizes[i - gaps - 1];
    most = Math.max(most, doors);
  });
  return { color, doors: most };
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
