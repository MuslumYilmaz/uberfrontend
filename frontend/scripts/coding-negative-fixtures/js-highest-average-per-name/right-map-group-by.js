// Right: groups the pairs with Map.groupBy.
export default function topAverage(rounds) {
  const groups = Map.groupBy(rounds, ([team]) => team);
  let best = -Infinity;
  for (const group of groups.values()) {
    const sum = group.reduce((total, [, points]) => total + points, 0);
    best = Math.max(best, sum / group.length);
  }
  return groups.size > 0 ? best : null;
}
