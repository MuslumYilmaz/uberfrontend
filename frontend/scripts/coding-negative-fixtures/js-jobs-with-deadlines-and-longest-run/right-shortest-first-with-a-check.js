// Right: takes the repairs from the shortest to the longest and keeps one when the whole plan is still in time, and searches in running totals
function chooseRepairs(repairs) {
  const plan = [];
  const inTime = () => {
    let hour = 0;
    for (const { hours, readyBy } of plan) {
      hour += hours;
      if (hour > readyBy) return false;
    }
    return true;
  };
  for (const repair of [...repairs].sort((a, b) => a.hours - b.hours)) {
    let place = 0;
    while (place < plan.length && plan[place].readyBy <= repair.readyBy) place += 1;
    plan.splice(place, 0, repair);
    if (!inTime()) plan.splice(place, 1);
  }
  return plan.map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const totals = new Map(); // color -> the doors up to the end of each group, with a 0 at the beginning
  for (let house = 0; house < street.length; house += 1) {
    const color = street[house];
    const list = totals.get(color) ?? [0];
    totals.set(color, list);
    if (house > 0 && street[house - 1] === color) list[list.length - 1] += 1;
    else list.push(list[list.length - 1] + 1);
  }
  let best = null;
  for (const [color, list] of totals) {
    for (let end = 1; end < list.length; end += 1) {
      const doors = list[end] - list[Math.max(0, end - gaps - 1)];
      if (best === null || doors >= best.doors) best = { color, doors };
    }
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
