// Wrong: keeps every group as a text such as "red|2", so a color with "|" in it breaks
// Fails: takes every color as it is written
function chooseRepairs(repairs) {
  const accepted = [];
  let closing = 0;
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    accepted.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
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
  let size = 0;
  for (let i = 0; i < street.length; i += 1) {
    size += 1;
    if (street[i + 1] !== street[i]) {
      runs.push(`${street[i]}|${size}`);
      size = 0;
    }
  }
  const groups = new Map();
  for (const run of runs) {
    const [color, length] = run.split('|');
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(Number(length));
  }
  let best = null;
  for (const [color, sizes] of groups) {
    let doors = 0;
    for (let i = 0; i < sizes.length; i += 1) {
      doors += sizes[i];
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (best === null || doors > best.doors) best = { color, doors };
    }
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;