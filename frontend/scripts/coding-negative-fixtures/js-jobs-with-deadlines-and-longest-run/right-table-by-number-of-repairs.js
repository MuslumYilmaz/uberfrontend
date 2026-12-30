// Right: a table with the earliest closing hour for every number of repairs, and two places that move over the doors of each color
function chooseRepairs(repairs) {
  const sorted = repairs.slice().sort((a, b) => a.readyBy - b.readyBy);
  const earliest = [0]; // number of repairs -> the earliest hour at which that many are done
  const improved = [];
  for (const { hours, readyBy } of sorted) {
    const changed = new Set();
    for (let count = earliest.length; count > 0; count -= 1) {
      const closing = earliest[count - 1] + hours;
      if (closing <= readyBy && closing < (earliest[count] ?? Infinity)) {
        earliest[count] = closing;
        changed.add(count);
      }
    }
    improved.push(changed);
  }
  const names = [];
  let count = earliest.length - 1;
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    if (!improved[i].has(count)) continue;
    names.push(sorted[i].name);
    count -= 1;
  }
  return names.reverse();
}

function bestPhoto(street, gaps) {
  const doorsOf = new Map();
  street.forEach((color, place) => {
    const doors = doorsOf.get(color) ?? [];
    const last = doors[doors.length - 1];
    const isNewGroup = last !== undefined && last.place !== place - 1;
    doors.push({ place, group: (last?.group ?? 0) + (isNewGroup ? 1 : 0) });
    doorsOf.set(color, doors);
  });
  let best = null;
  for (const [color, doors] of doorsOf) {
    let first = 0;
    for (let last = 0; last < doors.length; last += 1) {
      while (doors[last].group - doors[first].group > gaps) first += 1;
      if (!best || last - first + 1 > best.doors) best = { color, doors: last - first + 1 };
    }
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
