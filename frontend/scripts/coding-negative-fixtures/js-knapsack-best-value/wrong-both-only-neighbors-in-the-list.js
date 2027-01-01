// Wrong: looks only at things that stand next to each other in the list.
// Fails: can leave out the most expensive thing
// Fails: counts things that need 0 cm
// Fails: leaves out a thing that is longer than the table and uses the others
// Fails: finds the best sum for 24 small examples
// Fails: returns the best sum and the names for it
// Fails: gives the names in the order of the list
// Fails: takes the plan that needs the least space when the sums are equal
// Fails: names things that need 0 cm
// Fails: takes different things with the same name for different things
// Fails: finds a best plan for 24 small examples
// Fails: are right again when something was changed between two calls
// Fails: bestTotal is right for up to 40 things, in time
// Fails: bestPlan is right for up to 40 things, in time
function bestPlan(items, limit) {
  let best = { total: 0, cm: 0, names: [] };
  for (let from = 0; from < items.length; from += 1) {
    let cm = 0;
    let total = 0;
    for (let to = from; to < items.length && cm + items[to].cm <= limit; to += 1) {
      cm += items[to].cm;
      total += items[to].price;
      if (total > best.total || (total === best.total && cm < best.cm)) {
        best = { total, cm, names: items.slice(from, to + 1).map((item) => item.name) };
      }
    }
  }
  return { total: best.total, names: best.names };
}

function bestTotal(items, limit) {
  return bestPlan(items, limit).total;
}

const fleaMarket = { bestTotal, bestPlan };
export default fleaMarket;
