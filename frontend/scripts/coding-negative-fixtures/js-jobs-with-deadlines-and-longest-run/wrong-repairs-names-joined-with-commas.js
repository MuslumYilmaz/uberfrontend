// Wrong: keeps the names of a plan as one text with commas, so a name with a comma is torn apart
// Fails: returns every name as it is written

function chooseRepairs(repairs) {
  const plans = [{ closing: 0, names: '' }]; // number of repairs -> the plan that closes first
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    for (let count = plans.length; count > 0; count -= 1) {
      const shorter = plans[count - 1];
      const closing = shorter.closing + repair.hours;
      if (closing > repair.readyBy || (plans[count] && plans[count].closing <= closing)) continue;
      plans[count] = { closing, names: count === 1 ? repair.name : `${shorter.names},${repair.name}` };
    }
  }
  const { names } = plans[plans.length - 1];
  return names === '' ? [] : names.split(',');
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
