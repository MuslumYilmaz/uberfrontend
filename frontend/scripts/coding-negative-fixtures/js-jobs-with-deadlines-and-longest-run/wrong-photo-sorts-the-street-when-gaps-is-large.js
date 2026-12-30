// Wrong: sorts the street that it gets when gaps is so large that every door counts
// Fails: does not change the street
function chooseRepairs(repairs) {
  const plan = [];
  let closing = 0;
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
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
  let best = null;
  if (gaps >= street.length) {
    // No limit on interruptions: count each color.
    street.sort();
    let doors = 0;
    for (let i = 0; i < street.length; i += 1) {
      doors = street[i] === street[i - 1] ? doors + 1 : 1;
      if (!best || doors > best.doors) best = { color: street[i], doors };
    }
    return best;
  }
  const colors = new Map();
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
