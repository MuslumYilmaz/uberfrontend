// Wrong: remembers the largest number, but returns the color that was looked at last
// Fails: finds the most doors next to each other when no interruption is allowed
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
  if (street.length === 0) return null;
  const groups = new Map();
  street.forEach((color, house) => {
    if (!groups.has(color)) groups.set(color, []);
    const sizes = groups.get(color);
    if (house > 0 && street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  let most = 0;
  let color = '';
  for (const [name, sizes] of groups) {
    color = name;
    let doors = 0;
    sizes.forEach((size, i) => {
      doors += size;
      if (i > gaps) doors -= sizes[i - gaps - 1];
      most = Math.max(most, doors);
    });
  }
  return { color, doors: most };
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
