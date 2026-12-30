// Wrong: fills a table with a place for every hour up to the last one, so long repairs make it far too slow
// Fails: chooseRepairs gives a right answer in time for 1,500 repairs with different last hours
// Fails: chooseRepairs gives a right answer in time when 1,500 repairs have the same last hour
function chooseRepairs(repairs) {
  // best[hour]: the plan with the most repairs that closes at this hour
  const best = [{ count: 0 }];
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    for (let hour = repair.readyBy; hour >= repair.hours; hour -= 1) {
      const before = best[hour - repair.hours];
      if (before && !(best[hour]?.count > before.count)) best[hour] = { count: before.count + 1, before, repair };
    }
  }
  let winner = best[0];
  best.forEach((plan) => {
    if (plan.count > winner.count) winner = plan;
  });
  const names = [];
  for (let plan = winner; plan.repair; plan = plan.before) names.unshift(plan.repair.name);
  return names;
}

function bestPhoto(street, gaps) {
  const groups = new Map();
  let best = null;
  for (let start = 0, end = 0; start < street.length; start = end) {
    const color = street[start];
    while (street[end] === color) end += 1;
    if (!groups.has(color)) groups.set(color, []);
    const sizes = groups.get(color);
    sizes.push((sizes.at(-1) ?? 0) + end - start);
    const doors = sizes.at(-1) - (sizes.at(-gaps - 2) ?? 0);
    if (!best || doors > best.doors) best = { color, doors };
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
