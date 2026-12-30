// Right: works on copies of the line and keeps a whole order for every piece, and asks for each day what comes after it
function closingOrder(stops) {
  const known = {};
  const plan = (line) => {
    if (line.length <= 2) return { sum: 0, order: [] };
    const from = line[0];
    const to = line[line.length - 1];
    const key = JSON.stringify([from.name, to.name]);
    if (known[key]) return known[key];
    let best;
    for (let k = 1; k < line.length - 1; k++) {
      const a = plan(line.slice(0, k + 1));
      const b = plan(line.slice(k));
      const sum = a.sum + b.sum + line[k].passengers * (to.km - from.km);
      if (!best || sum < best.sum) best = { sum, order: [...a.order, ...b.order, line[k].name] };
    }
    known[key] = best;
    return best;
  };
  return plan(stops).order;
}

function daysToPlay(coins, rest) {
  const nothing = { sum: 0, days: 0 };
  const plans = new Map();
  for (let day = coins.length; day >= 1; day--) {
    const without = plans.get(day + 1) ?? nothing;
    const after = plans.get(day + rest + 1) ?? nothing;
    const withDay = { sum: coins[day - 1] + after.sum, days: after.days + 1, day, after };
    const isBetter = withDay.sum > without.sum || (withDay.sum === without.sum && withDay.days < without.days);
    plans.set(day, isBetter ? withDay : without);
  }
  const result = [];
  let plan = plans.get(1) ?? nothing;
  while (plan.day) {
    result.push(plan.day);
    plan = plan.after;
  }
  return result;
}

const city = { closingOrder, daysToPlay };
export default city;
