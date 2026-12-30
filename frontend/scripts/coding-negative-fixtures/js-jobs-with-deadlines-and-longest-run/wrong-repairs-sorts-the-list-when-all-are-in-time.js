// Wrong: sorts the list that it gets when all repairs can be finished in time
// Fails: does not change the list or its repairs
const byLastHour = (a, b) => a.readyBy - b.readyBy;

function chooseRepairs(repairs) {
  let hour = 0;
  const allFit = [...repairs].sort(byLastHour).every((repair) => (hour += repair.hours) <= repair.readyBy);
  if (allFit) return repairs.sort(byLastHour).map((repair) => repair.name);

  const plan = [];
  let closing = 0;
  for (const repair of [...repairs].sort(byLastHour)) {
    plan.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      let longest = 0;
      for (let i = 1; i < plan.length; i += 1) if (plan[i].hours > plan[longest].hours) longest = i;
      closing -= plan[longest].hours;
      plan.splice(longest, 1);
    }
  }
  return plan.map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const colors = new Map();
  let best = null;
  let start = 0;
  for (let i = 0; i < street.length; i += 1) {
    if (street[i + 1] === street[i]) continue;
    const color = street[i];
    if (!colors.has(color)) colors.set(color, { sizes: [], sum: 0 });
    const state = colors.get(color);
    state.sizes.push(i - start + 1);
    state.sum += i - start + 1;
    if (state.sizes.length > gaps + 1) state.sum -= state.sizes[state.sizes.length - gaps - 2];
    if (!best || state.sum > best.doors) best = { color, doors: state.sum };
    start = i + 1;
  }
  return best;
}

export default { chooseRepairs, bestPhoto };
