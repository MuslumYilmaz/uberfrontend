// Wrong: keeps the names that were given back in one text, so Ann Lee also takes Lee away
// Fails: returns every name as it is written
function chooseRepairs(repairs) {
  const sorted = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const accepted = [];
  let givenBack = '';
  let closing = 0;
  for (const repair of sorted) {
    accepted.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      let longest = 0;
      for (let i = 1; i < accepted.length; i += 1) {
        if (accepted[i].hours > accepted[longest].hours) longest = i;
      }
      closing -= accepted[longest].hours;
      givenBack += `${accepted[longest].name}\n`;
      accepted.splice(longest, 1);
    }
  }
  return sorted.filter((repair) => !givenBack.includes(`${repair.name}\n`)).map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const groups = new Map();
  let start = 0;
  while (start < street.length) {
    const color = street[start];
    let end = start + 1;
    while (street[end] === color) end += 1;
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(end - start);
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
