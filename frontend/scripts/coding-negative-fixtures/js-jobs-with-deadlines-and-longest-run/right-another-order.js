// Right: exchanges a longer repair for a shorter one, and gives the names in another order that is in time as well
function chooseRepairs(repairs) {
  const chosen = [];
  let total = 0;
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    if (total + repair.hours <= repair.readyBy) {
      chosen.push(repair);
      total += repair.hours;
      continue;
    }
    const most = Math.max(0, ...chosen.map(({ hours }) => hours));
    if (repair.hours >= most) continue;
    const place = chosen.findLastIndex(({ hours }) => hours === most);
    chosen[place] = repair;
    total += repair.hours - most;
  }
  // Fills the plan from its end: the last repair can be any one that may be finished then. The longest one goes last.
  const names = [];
  while (chosen.length > 0) {
    let last = -1;
    chosen.forEach((repair, i) => {
      if (repair.readyBy >= total && (last < 0 || repair.hours > chosen[last].hours)) last = i;
    });
    const [repair] = chosen.splice(last, 1);
    names.unshift(repair.name);
    total -= repair.hours;
  }
  return names;
}

function bestPhoto(street, gaps) {
  const width = gaps + 1;
  const seen = new Map(); // color -> its doors so far, and the doors in front of its latest groups, in a ring
  let color = null;
  let doors = 0;
  street.forEach((door, house) => {
    if (!seen.has(door)) seen.set(door, { count: 0, groups: 0, ring: [] });
    const state = seen.get(door);
    if (door !== street[house - 1]) {
      state.ring[state.groups % width] = state.count;
      state.groups += 1;
    }
    state.count += 1;
    const oldest = state.groups > width ? state.groups % width : 0;
    const photo = state.count - state.ring[oldest];
    if (photo > doors) [color, doors] = [door, photo];
  });
  return color === null ? null : { color, doors };
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
