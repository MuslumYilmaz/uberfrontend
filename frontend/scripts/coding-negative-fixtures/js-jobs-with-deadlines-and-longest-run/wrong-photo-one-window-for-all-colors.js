// Wrong: moves one window over the whole street and starts again whenever the color of the photo is not the current one
// Fails: counts the doors on both sides of an interruption
// Fails: allows as many interruptions as gaps says, and no more
// Fails: compares all colors of the street
// Fails: finds the best photo at each end of the street
// Fails: works when gaps is larger than the number of interruptions
// Fails: finds the best photo in 150 short streets
// Fails: bestPhoto gives the right photo in time when two colors take turns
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
  let best = { color: street[0], doors: 1 };
  let color = street[0];
  let doors = 0;
  let interruptions = 0;
  street.forEach((door, house) => {
    if (door === color) {
      doors += 1;
    } else if (street[house - 1] === color) {
      interruptions += 1;
      if (interruptions > gaps) {
        color = door;
        doors = 1;
        interruptions = 0;
      }
    }
    if (doors > best.doors) best = { color, doors };
  });
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
