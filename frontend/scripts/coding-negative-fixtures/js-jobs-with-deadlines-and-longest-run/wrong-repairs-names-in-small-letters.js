// Wrong: compares the names in small letters and without spaces at the ends, so "Ida" and "ida" are the same
// Fails: returns every name as it is written
const keyOf = (name) => name.trim().toLowerCase();

function chooseRepairs(repairs) {
  const ordered = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const accepted = [];
  const rejected = new Set();
  let closing = 0;
  for (const repair of ordered) {
    accepted.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      let longest = 0;
      for (let i = 1; i < accepted.length; i += 1) {
        if (accepted[i].hours > accepted[longest].hours) longest = i;
      }
      const [out] = accepted.splice(longest, 1);
      closing -= out.hours;
      rejected.add(keyOf(out.name));
    }
  }
  return ordered.filter((repair) => !rejected.has(keyOf(repair.name))).map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const groups = new Map();
  let start = 0;
  while (start < street.length) {
    let end = start + 1;
    while (street[end] === street[start]) end += 1;
    if (!groups.has(street[start])) groups.set(street[start], []);
    groups.get(street[start]).push(end - start);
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