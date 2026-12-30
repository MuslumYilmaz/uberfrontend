// Wrong: keeps the plan as an object from name to hours, and an object puts names such as 3 and 20 in the order of the numbers
// Fails: returns every name as it is written

function chooseRepairs(repairs) {
  const plan = {};
  let closing = 0;
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    plan[repair.name] = repair.hours;
    closing += repair.hours;
    if (closing > repair.readyBy) {
      let longest = repair.name;
      for (const name in plan) if (plan[name] > plan[longest]) longest = name;
      closing -= plan[longest];
      delete plan[longest];
    }
  }
  return Object.keys(plan);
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
