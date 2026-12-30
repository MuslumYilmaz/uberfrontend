// Wrong: treats two texts that only look alike as one color
// Fails: takes every color as it is written
function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const accepted = [];
  let closing = 0;
  for (const repair of byLastHour) {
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
  const seen = new Map();
  let best = null;
  let previous = null;
  for (const color of street) {
    const key = color.normalize('NFKC');
    let state = seen.get(key);
    if (!state) {
      state = { color, doors: 0, before: [] };
      seen.set(key, state);
    }
    if (key !== previous) state.before.push(state.doors);
    previous = key;
    state.doors += 1;
    const doors = state.doors - state.before[Math.max(0, state.before.length - 1 - gaps)];
    if (best === null || doors > best.doors) best = { color: state.color, doors };
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
