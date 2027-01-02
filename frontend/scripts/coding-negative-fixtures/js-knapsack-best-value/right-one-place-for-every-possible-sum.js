// Right: has one place for every sum up to 4,000 euros, also for short lists, and copies all of them for each thing.
function bestPlan(items, limit) {
  let plans = Array.from({ length: 4001 }, () => ({ cm: Infinity, names: [] }));
  plans[0] = { cm: 0, names: [] };
  for (const { name, cm, price } of items) {
    plans = plans.map((old, sum) => {
      const rest = plans[sum - price];
      return rest && rest.cm + cm <= limit && rest.cm + cm < old.cm
        ? { cm: rest.cm + cm, names: [...rest.names, name] }
        : { ...old };
    });
  }
  let total = 4000;
  while (plans[total].cm > limit) total -= 1;
  return { total, names: plans[total].names };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
