// Wrong: treats place 0 as a place that was never stored, so the first door is counted as if it stood alone
// Fails: counts the doors on both sides of an interruption
// Fails: counts several houses next to each other as one interruption
// Fails: counts them as one interruption also when they have different colors
// Fails: allows as many interruptions as gaps says, and no more
// Fails: finds the best photo at each end of the street
// Fails: works when all doors have the same color
// Fails: takes every color as it is written
// Fails: finds the best photo in 150 short streets
// Fails: bestPhoto gives the right photo in time for 12,500 colors
// Fails: bestPhoto gives the right photo in time when all doors have the same color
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
  const lastPlace = {};
  const groups = {};
  street.forEach((color, house) => {
    if (!lastPlace[color] || lastPlace[color] !== house - 1) (groups[color] ??= []).push(1);
    else groups[color][groups[color].length - 1] += 1;
    lastPlace[color] = house;
  });
  let best = null;
  for (const [color, sizes] of Object.entries(groups)) {
    let doors = 0;
    sizes.forEach((size, i) => {
      doors += size;
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (best === null || doors > best.doors) best = { color, doors };
    });
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
