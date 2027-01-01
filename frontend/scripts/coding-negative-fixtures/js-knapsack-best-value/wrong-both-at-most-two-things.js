// Wrong: compares single things and pairs only.
// Fails: returns the best sum for tables of different lengths
// Fails: can leave out the most expensive thing
// Fails: finds the best sum for 24 small examples
// Fails: returns the best sum and the names for it
// Fails: gives the names in the order of the list
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: names things that need 0 cm
// Fails: takes different things with the same name for different things
// Fails: returns every name as it is
// Fails: finds a best plan for 24 small examples
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  let best = { total: 0, cm: 0, names: [] };
  const tryOut = (chosen) => {
    const cm = chosen.reduce((sum, item) => sum + item.cm, 0);
    const total = chosen.reduce((sum, item) => sum + item.price, 0);
    if (cm > limit) return;
    if (total > best.total || (total === best.total && cm < best.cm)) {
      best = { total, cm, names: chosen.map((item) => item.name) };
    }
  };
  items.forEach((first, index) => {
    tryOut([first]);
    items.slice(index + 1).forEach((second) => tryOut([first, second]));
  });
  return { total: best.total, names: best.names };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
