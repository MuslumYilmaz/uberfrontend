// Wrong: trims the colors, so "red" and "red " count as one color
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
  const colors = street.map((color) => color.trim());
  const groups = new Map();
  let start = 0;
  while (start < colors.length) {
    let end = start + 1;
    while (colors[end] === colors[start]) end += 1;
    if (!groups.has(colors[start])) groups.set(colors[start], []);
    groups.get(colors[start]).push(end - start);
    start = end;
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