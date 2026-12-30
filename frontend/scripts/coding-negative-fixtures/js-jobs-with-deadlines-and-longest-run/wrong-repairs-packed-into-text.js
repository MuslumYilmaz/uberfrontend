// Wrong: packs every repair into one text and splits it again, but a name can have the same sign
// Fails: returns every name as it is written
function chooseRepairs(repairs) {
  const tickets = repairs.map((repair) => `${repair.readyBy}|${repair.hours}|${repair.name}`);
  tickets.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  const accepted = [];
  let closing = 0;
  for (const ticket of tickets) {
    const [readyBy, hours, name] = ticket.split('|');
    accepted.push({ name, hours: Number(hours) });
    closing += Number(hours);
    if (closing > Number(readyBy)) {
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
  for (let house = 0; house < street.length; house += 1) {
    const color = street[house];
    let state = seen.get(color);
    if (state === undefined) {
      state = { doors: 0, before: [] };
      seen.set(color, state);
    }
    if (house === 0 || street[house - 1] !== color) state.before.push(state.doors);
    state.doors += 1;
    const first = Math.max(0, state.before.length - 1 - gaps);
    const doors = state.doors - state.before[first];
    if (best === null || doors > best.doors) best = { color, doors };
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
