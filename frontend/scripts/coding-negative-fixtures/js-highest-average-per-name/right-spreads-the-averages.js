// Right: hands all averages to Math.max at once.
export default function topAverage(rounds) {
  if (rounds.length === 0) {
    return null;
  }
  const totals = rounds.reduce((map, [team, points]) => {
    const [sum, count] = map.get(team) ?? [0, 0];
    return map.set(team, [sum + points, count + 1]);
  }, new Map());
  return Math.max(...[...totals.values()].map(([sum, count]) => sum / count));
}
