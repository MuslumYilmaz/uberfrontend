// Wrong: keeps the plan as one text and cuts a name out with replace, so it can hit a part of another name
// Fails: returns every name as it is written

function chooseRepairs(repairs) {
  let plan = '';
  const accepted = [];
  let closing = 0;
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    plan += `${repair.name}|`;
    accepted.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      accepted.sort((a, b) => a.hours - b.hours);
      const longest = accepted.pop();
      closing -= longest.hours;
      plan = plan.replace(`${longest.name}|`, '');
    }
  }
  return plan.split('|').filter(Boolean);
}

function bestPhoto(street, gaps) {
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

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
